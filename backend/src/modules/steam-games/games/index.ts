import { written } from '../famous-games';
import { ACTION_GAMES } from './action';
import { ANIME_AND_FIGHTING_GAMES } from './anime-and-fighting';
import { FAMILY_GAMES } from './family';
import { HORROR_GAMES } from './horror';
import { INDIE_GAMES } from './indie';
import { RACING_AND_SIMULATORS_GAMES } from './racing-and-simulators';
import { ROLE_PLAYING_GAMES } from './role-playing';
import { SHOOTERS_GAMES } from './shooters';
import { STORY_GAMES } from './story';
import { STRATEGY_GAMES } from './strategy';
import { SURVIVAL_AND_FRIENDS_GAMES } from './survival-and-friends';

/** More games with their pages written, by what they are */
export const MORE_GAMES = written([
  ...ACTION_GAMES,
  ...ANIME_AND_FIGHTING_GAMES,
  ...FAMILY_GAMES,
  ...HORROR_GAMES,
  ...INDIE_GAMES,
  ...RACING_AND_SIMULATORS_GAMES,
  ...ROLE_PLAYING_GAMES,
  ...SHOOTERS_GAMES,
  ...STORY_GAMES,
  ...STRATEGY_GAMES,
  ...SURVIVAL_AND_FRIENDS_GAMES,
]);
