import type {UiPluginContext} from '../../../packages/client/src/api';
import {contributeThemes} from '../../../packages/theme-art/src';
import {theme} from './theme';

/** Contributes the Aurora theme to Settings → Appearance. Disabling this plugin removes it; a workspace on it paints
 * Graphite until the plugin is enabled again. */
export function apply(ctx:UiPluginContext){
 contributeThemes(ctx,"Aurora",[theme]);
}
