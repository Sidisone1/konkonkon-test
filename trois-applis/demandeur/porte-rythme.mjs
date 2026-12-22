export const KNOCKS = [ "FP007-coup-1.mp3", "FP007-coup-2.mp3", "FP007-coup-3.mp3" ];

export function createKnockSequence({play: play, onKnock: onKnock, onOpen: onOpen}) {
 let i = 0;
 return () => {
  if (i === 3) return false;
  const clip = KNOCKS[i++];
  play(clip);
  onKnock(i);
  if (i === 3) onOpen();
  return true;
 };
}

export const DOOR_GREETING = Object.freeze({
 fr: "Bienvenue sur KonKonKon. Que recherchez-vous ? Veuillez activer votre micro pour parler directement.",
 en: "Welcome to KonKonKon. What are you looking for? Please turn on your microphone to speak.",
 bm: "I ni ce KonKonKon kɔnɔ. I bɛ mun ɲini? I ka mikoro dayɛlɛ walasa ka kuma."
});

export async function finishDoorEntry({play: play, stillAtDoor: stillAtDoor, enter: enter, announce: announce}) {
 await play("V01.mp3");
 if (!stillAtDoor()) return false;
 enter();
 announce();
 return true;
}