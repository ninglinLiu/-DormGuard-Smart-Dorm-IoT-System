/** Hardware constants from IOT104TC 温湿度模块 */
export const CLIMATE_HARDWARE = {
  dhtPin: 'D2',
  relayPin: 'D8',
  lcdSda: 'A4',
  lcdScl: 'A5',
  lcdAddress: '0x27',
  fanOnTemp: 28.0,
  fanOffTemp: 27.0,
  relayActiveLow: true,
} as const;

export const WIRE_COLORS = {
  vcc5v: '#e74c3c',
  gnd: '#2c3e50',
  dhtData: '#f1c40f',
  relaySignal: '#e67e22',
  i2cSda: '#3498db',
  i2cScl: '#9b59b6',
  fanPower: '#1abc9c',
} as const;
