// Register only the controls used by the Windows shell, on the client.
import '@fluentui/web-components/button.js';
import '@fluentui/web-components/anchor-button.js';
import '@fluentui/web-components/badge.js';
import '@fluentui/web-components/progress-bar.js';
import { setTheme } from '@fluentui/web-components/theme/set-theme.js';
import { webDarkTheme } from '@fluentui/tokens';

setTheme({
  ...webDarkTheme,
  fontFamilyBase: "'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif",
  colorBrandBackground: '#60cdff',
  colorBrandBackgroundHover: '#56bce9',
  colorBrandBackgroundPressed: '#4faad4',
  colorNeutralForegroundOnBrand: '#061522',
  borderRadiusMedium: '4px',
});
