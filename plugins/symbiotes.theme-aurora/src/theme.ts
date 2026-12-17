import {artTheme} from '../../../packages/theme-art/src';
import * as module from './art';

/** The veil is a few points above the least that keeps every text colour at 4.5:1 over the art (tests/theme-plugins.test.ts). */
export const theme=artTheme(module,'symbiotes.theme-aurora/aurora',"Aurora","Northern lights",0.67);
