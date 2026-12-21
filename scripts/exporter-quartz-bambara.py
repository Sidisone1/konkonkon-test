"""Export local RobotsMali QuartzNet v1 to a W8 ONNX model, without importing NeMo."""
import sys, json
from pathlib import Path
import numpy as np
import torch
import yaml
from onnx import helper as h, TensorProto, numpy_helper, checker, save
directory,out=map(Path,sys.argv[1:3]);out.mkdir(parents=True,exist_ok=True)
config=yaml.safe_load((directory/'model_config.yaml').read_text())
state={k:t.numpy() for k,t in torch.load(directory/'model_weights.ckpt',map_location='cpu',weights_only=True).items()}
nodes=[];initial=[];ix=0
def data(name,value):
 initial.append(numpy_helper.from_array(np.array(value),name));return name
def op(kind,inputs,**attrs):
 global ix
 ix+=1;name=f'n{ix}';nodes.append(h.make_node(kind,inputs,[name],name=name,**attrs));return name
def conv(x,w,b,stride=1,dil=1,group=1):
 pad=(w.shape[-1]-1)*dil//2
 scale=np.maximum(np.max(np.abs(w),axis=(1,2))/127,1e-9).astype(np.float32)
 packed=np.clip(np.round(w/scale[:,None,None]),-127,127).astype(np.int8)
 num=f'w{ix}'
 d=op('DequantizeLinear',[data(num,packed),data(num+'s',scale),data(num+'z',np.zeros_like(scale,dtype=np.int8))],axis=0)
 return op('Conv',[x,d,data(num+'b',b)],pads=[pad,pad],strides=[stride],dilations=[dil],group=group)
def folded(w,prefix):
 beta=state[prefix+'.bias'];scale=state[prefix+'.weight']/np.sqrt(state[prefix+'.running_var']+1e-5)
 return w*scale[:,None,None],(beta-scale*state[prefix+'.running_mean']).astype(np.float32)
x='mel'
for i,c in enumerate(config['encoder']['jasper']):
 b=f'encoder.encoder.{i}.';first=x; repeat=c['repeat']; dilation=c['dilation'][0]; stride=c['stride'][0]
 for j in range(repeat):
  n=j*5
  if c.get('separable',False):
   d=state[b+f'mconv.{n}.conv.weight']
   x=conv(x,d,np.zeros(d.shape[0],np.float32),stride if j==0 else 1,dilation,d.shape[0])
   w,bias=folded(state[b+f'mconv.{n+1}.conv.weight'],b+f'mconv.{n+2}')
   x=conv(x,w,bias)
  else:
   w,bias=folded(state[b+f'mconv.{n}.conv.weight'],b+f'mconv.{n+1}')
   x=conv(x,w,bias,stride if j==0 else 1,dilation)
  if j==repeat-1 and c['residual']:
   w,bias=folded(state[b+'res.0.0.conv.weight'],b+'res.0.1')
   x=op('Add',[x,conv(first,w,bias)])
  x=op('Relu',[x])
x=conv(x,state['decoder.decoder_layers.0.weight'],state['decoder.decoder_layers.0.bias'])
graph=h.make_graph(nodes,'RobotsMali QuartzNet 15x5 Bambara v1 W8',
 [h.make_tensor_value_info('mel',TensorProto.FLOAT,[1,64,'frames'])],
 [h.make_tensor_value_info(x,TensorProto.FLOAT,[1,47,'reduced_frames'])],initial)
model=h.make_model(graph,producer_name='KonKonKon',opset_imports=[h.make_opsetid('',17)],ir_version=8)
checker.check_model(model);save(model,out/'quartz-bm-w8.onnx')
(out/'quartz-bm.json').write_text(json.dumps({'vocab':config['decoder']['vocabulary'],'outputs':x,
 'fb':state['preprocessor.featurizer.fb'].reshape(64,257).tolist(),'window':state['preprocessor.featurizer.window'].tolist()},ensure_ascii=False,separators=(',',':')))
