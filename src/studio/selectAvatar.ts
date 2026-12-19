import { useTourConfig } from '../tour/configStore';
import { guessVoiceGender } from '../tour/speech';
import type { AvatarId } from '../tour/types';
import { PERSONAS } from './personas';

/** Switch the guide's avatar. Keeps a custom name, renames default persona names,
 *  and drops a voice whose gender no longer matches. */
export function selectAvatar(id: AvatarId) {
  useTourConfig.getState().editDraft((d) => {
    const prev = d.guide.avatarId;
    if (prev === id) return;
    d.guide.avatarId = id;
    if (d.guide.name === PERSONAS[prev].name) d.guide.name = PERSONAS[id].name;
    if (d.guide.voiceURI && id !== 'robot') {
      const v = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices().find((x) => x.voiceURI === d.guide.voiceURI) : undefined;
      if (v && guessVoiceGender(v) !== id) d.guide.voiceURI = undefined;
    }
  });
}
