import { useCallback, useRef, useState } from 'react';
import { CLIMATE_HARDWARE, WIRE_COLORS } from '../../config/climate';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import './CircuitRoom.css';

const MIN_SCALE = 0.45;
const MAX_SCALE = 3.5;
const SVG_W = 1600;
const SVG_H = 900;

/** Manhattan wire: list of [x,y] points connected by H/V segments */
function MWire({
  points,
  color,
  label,
  labelX,
  labelY,
  animated,
}: {
  points: [number, number][];
  color: string;
  label: string;
  labelX: number;
  labelY: number;
  animated?: boolean;
}) {
  const d = points.reduce((acc, [x, y], i) => (i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`), '');
  return (
    <g className="wire-group">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'wire-flow' : ''}
      />
      <rect
        x={labelX - 4}
        y={labelY - 10}
        width={label.length * 5.8 + 8}
        height="14"
        rx="3"
        fill="#0a0a0c"
        opacity="0.9"
      />
      <text x={labelX} y={labelY} fill={color} fontSize="9" fontFamily="monospace">
        {label}
      </text>
    </g>
  );
}

function PinLabel({
  x,
  y,
  label,
  color,
  lx,
  ly,
}: {
  x: number;
  y: number;
  label: string;
  color: string;
  lx: number;
  ly: number;
}) {
  return (
    <g>
      <line x1={x} y1={y} x2={lx} y2={ly} stroke={color} strokeWidth="1" opacity="0.7" />
      <circle cx={x} cy={y} r="3" fill={color} />
      <text x={lx + 4} y={ly + 3} fill={color} fontSize="8" fontFamily="monospace" fontWeight="bold">
        {label}
      </text>
    </g>
  );
}

export function CircuitRoom() {
  const { climate, selectedSensorId, selectSensor } = useSystem();
  const { t } = useI18n();
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const lastPoint = useRef({ x: 0, y: 0 });

  const arduinoX = 80;
  const arduinoY = 280;
  const arduinoW = 220;
  const arduinoH = 130;

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const zoomBy = useCallback((delta: number) => {
    setScale((s) => clampScale(s + delta));
  }, []);

  const resetView = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setScale((s) => clampScale(s + (e.deltaY > 0 ? -0.15 : 0.15)));
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setDragging(true);
    lastPoint.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPoint.current.x;
      const dy = e.clientY - lastPoint.current.y;
      lastPoint.current = { x: e.clientX, y: e.clientY };
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
    },
    [dragging],
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    setDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  }, []);

  return (
    <div className="circuit-room">
      <div className="circuit-title-bar">
        <span>{t('circuit.title')}</span>
        <span className="circuit-sub">{t('circuit.sub')}</span>
      </div>

      <div className="circuit-toolbar">
        <span className="circuit-pan-hint">{t('twin.circuitPanHint')}</span>
        <div className="circuit-zoom-btns">
          <button type="button" onClick={() => zoomBy(0.3)} title={t('twin.circuitZoomIn')}>
            +
          </button>
          <button type="button" onClick={() => zoomBy(-0.3)} title={t('twin.circuitZoomOut')}>
            −
          </button>
          <button type="button" onClick={resetView} title={t('twin.circuitReset')}>
            ⟲
          </button>
        </div>
      </div>

      <div
        className={`circuit-viewport ${dragging ? 'is-dragging' : ''}`}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="circuit-pan-layer"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          }}
        >
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            width={SVG_W}
            height={SVG_H}
            className="circuit-svg"
            aria-label="Internal circuit wiring"
          >
        <defs>
          <pattern id="gridDots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="1" fill="#444" />
          </pattern>
          <filter id="chipShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.4" />
          </filter>
        </defs>

        <rect x="20" y="50" width="1560" height="830" rx="10" fill="#141210" stroke="#3a3630" strokeWidth="2" />
        <rect x="40" y="70" width="1520" height="790" rx="6" fill="url(#gridDots)" opacity="0.35" />

        {/* Power rails */}
        <rect x="50" y="80" width="1500" height="22" fill="#2a1515" rx="3" />
        <text x="60" y="95" fill={WIRE_COLORS.vcc5v} fontSize="11" fontFamily="monospace">
          +5V RAIL (RED)
        </text>
        <rect x="50" y="828" width="1500" height="22" fill="#151820" rx="3" />
        <text x="60" y="843" fill={WIRE_COLORS.gnd} fontSize="11" fontFamily="monospace">
          GND RAIL (BLACK)
        </text>

        {/* === ARDUINO UNO (left) === */}
        <g
          transform={`translate(${arduinoX}, ${arduinoY})`}
          filter="url(#chipShadow)"
          className="clickable-board"
          onClick={() => selectSensor('lcd')}
        >
          <rect width={arduinoW} height={arduinoH} rx="5" fill="#00979d" stroke="#007a80" strokeWidth="2" />
          <rect x="12" y="12" width="196" height="72" rx="3" fill="#006068" />
          <text x="110" y="38" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="bold">
            ARDUINO UNO R3
          </text>
          <text x="110" y="56" textAnchor="middle" fill="#a0e8ec" fontSize="9">
            ATmega328P · USB Powered
          </text>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (
            <rect key={`d${i}`} x={18 + i * 13} y="92" width="7" height="22" fill="#333" stroke="#555" rx="1" />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={`a${i}`} x={18 + i * 13} y="118" width="7" height="10" fill="#2a2a2a" stroke="#555" rx="1" />
          ))}
          <PinLabel x={44} y={114} label="D2" color={WIRE_COLORS.dhtData} lx={20} ly={148} />
          <PinLabel x={122} y={114} label="D8" color={WIRE_COLORS.relaySignal} lx={100} ly={148} />
          <PinLabel x={174} y={124} label="A4" color={WIRE_COLORS.i2cSda} lx={150} ly={148} />
          <PinLabel x={187} y={124} label="A5" color={WIRE_COLORS.i2cScl} lx={163} ly={158} />
        </g>

        {/* === DHT11 (center-left top) === */}
        <g transform="translate(420, 160)" className="clickable-board" onClick={() => selectSensor('climate')}>
          <rect width="100" height="110" rx="5" fill="#2980b9" stroke="#1a5276" strokeWidth="2" />
          <rect x="32" y="10" width="36" height="44" rx="18" fill="#1a5276" />
          <rect x="38" y="58" width="24" height="34" rx="2" fill="#154360" />
          <text x="50" y="102" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
            DHT11
          </text>
          <circle cx="12" cy="78" r="4" fill={WIRE_COLORS.vcc5v} />
          <circle cx="12" cy="90" r="4" fill={WIRE_COLORS.gnd} />
          <circle cx="12" cy="102" r="4" fill={WIRE_COLORS.dhtData} />
          <text x="20" y="81" fill="#ccc" fontSize="7">
            5V
          </text>
          <text x="20" y="93" fill="#ccc" fontSize="7">
            GND
          </text>
          <text x="20" y="105" fill="#ccc" fontSize="7">
            DATA
          </text>
        </g>

        {/* === RELAY (center-left bottom) === */}
        <g transform="translate(420, 420)" className="clickable-board" onClick={() => selectSensor('climate')}>
          <rect width="110" height="90" rx="5" fill="#2c3e50" stroke="#1a252f" strokeWidth="2" />
          <rect x="12" y="12" width="38" height="38" rx="3" fill="#444" stroke="#666" />
          <circle
            cx="31"
            cy="31"
            r="10"
            fill={climate.fanOn ? '#e74c3c' : '#555'}
            className={climate.fanOn ? 'relay-on' : ''}
          />
          <text x="65" y="32" fill="#fff" fontSize="10">
            5V RELAY
          </text>
          <text x="65" y="48" fill="#aaa" fontSize="8">
            Single CH · Active LOW
          </text>
          <text x="55" y="72" fill={climate.fanOn ? '#5ec482' : '#888'} fontSize="10" fontFamily="monospace">
            {climate.fanOn ? 'CLOSED' : 'OPEN'}
          </text>
          <circle cx="12" cy="78" r="3" fill={WIRE_COLORS.relaySignal} />
          <text x="18" y="81" fill="#888" fontSize="7">
            IN
          </text>
        </g>

        {/* === LCD (center-right) === */}
        <g transform="translate(720, 200)" className="clickable-board" onClick={() => selectSensor('lcd')}>
          <rect width="180" height="80" rx="4" fill="#1a3020" stroke="#2ecc71" strokeWidth="2" />
          <rect x="10" y="10" width="160" height="42" rx="3" fill="#0c1810" stroke="#3ddc84" />
          <text x="90" y="28" textAnchor="middle" fill="#3ddc84" fontSize="12" fontFamily="monospace">
            {climate.lcdPage === 0
              ? `T:${climate.temperature.toFixed(1)}C H:${climate.humidity}%`
              : `Fan:${climate.fanOn ? 'ON' : 'OFF'} Auto`}
          </text>
          <text x="90" y="44" textAnchor="middle" fill="#3ddc84" fontSize="9" fontFamily="monospace" opacity="0.6">
            LCD 1602 · I2C {CLIMATE_HARDWARE.lcdAddress}
          </text>
          <text x="90" y="72" textAnchor="middle" fill="#5ec482" fontSize="9">
            SDA→A4 · SCL→A5
          </text>
        </g>

        {/* === 5V FAN (right) === */}
        <g
          transform="translate(1180, 340)"
          className={`clickable-board ${climate.fanOn ? 'fan-spin' : ''}`}
          onClick={() => selectSensor('climate')}
        >
          <rect x="-8" y="38" width="76" height="14" rx="4" fill="#333" />
          <circle cx="30" cy="22" r="30" fill="none" stroke="#666" strokeWidth="3" />
          <line x1="30" y1="-6" x2="30" y2="50" stroke="#888" strokeWidth="4" strokeLinecap="round" />
          <line x1="0" y1="22" x2="60" y2="22" stroke="#888" strokeWidth="4" strokeLinecap="round" />
          <text x="30" y="68" textAnchor="middle" fill="#1abc9c" fontSize="11">
            5V FAN
          </text>
          <text x="30" y="82" textAnchor="middle" fill="#888" fontSize="8">
            via Relay NO/COM
          </text>
        </g>

        {/* === Bottom row sensors === */}
        <g transform="translate(420, 680)" onClick={() => selectSensor('pir')} className="clickable-board">
          <rect width="80" height="56" rx="4" fill="#34495e" stroke="#7f8c8d" />
          <text x="40" y="24" textAnchor="middle" fill="#ecf0f1" fontSize="9">
            PIR HC-SR501
          </text>
          <text x="40" y="42" textAnchor="middle" fill="#95a5a6" fontSize="8">
            Digital D3
          </text>
        </g>
        <g transform="translate(540, 680)" onClick={() => selectSensor('flame')} className="clickable-board">
          <rect width="80" height="56" rx="4" fill="#4a2020" stroke="#e74c3c" />
          <text x="40" y="24" textAnchor="middle" fill="#e74c3c" fontSize="9">
            FLAME IR
          </text>
          <text x="40" y="42" textAnchor="middle" fill="#c0392b" fontSize="8">
            Analog A0
          </text>
        </g>
        <g transform="translate(660, 680)" onClick={() => selectSensor('gas')} className="clickable-board">
          <rect width="80" height="56" rx="4" fill="#2c2c40" stroke="#9b59b6" />
          <text x="40" y="24" textAnchor="middle" fill="#bb8fce" fontSize="9">
            MQ GAS
          </text>
          <text x="40" y="42" textAnchor="middle" fill="#8e44ad" fontSize="8">
            Analog A1
          </text>
        </g>
        <g transform="translate(780, 680)" onClick={() => selectSensor('sound')} className="clickable-board">
          <rect width="80" height="56" rx="4" fill="#1a3040" stroke="#3498db" />
          <text x="40" y="24" textAnchor="middle" fill="#85c1e9" fontSize="9">
            SOUND MIC
          </text>
          <text x="40" y="42" textAnchor="middle" fill="#2980b9" fontSize="8">
            Analog A2
          </text>
        </g>
        <g transform="translate(900, 680)" onClick={() => selectSensor('buzzer')} className="clickable-board">
          <rect width="80" height="56" rx="4" fill="#403020" stroke="#d4a054" />
          <text x="40" y="24" textAnchor="middle" fill="#d4a054" fontSize="9">
            BUZZER
          </text>
          <text x="40" y="42" textAnchor="middle" fill="#a08040" fontSize="8">
            D12 Active
          </text>
        </g>

        {/* USB cable */}
        <path d="M 80 420 L 40 480 L 40 540" fill="none" stroke="#555" strokeWidth="6" strokeLinecap="round" />
        <rect x="22" y="540" width="36" height="16" rx="3" fill="#888" stroke="#666" />
        <text x="40" y="572" textAnchor="middle" fill="#888" fontSize="9">
          USB → PC
        </text>

        {/* === MANHATTAN WIRES === */}
        {/* DHT11 power */}
        <MWire
          points={[
            [124, 238],
            [124, 120],
            [432, 120],
            [432, 238],
          ]}
          color={WIRE_COLORS.vcc5v}
          label="5V"
          labelX={260}
          labelY={112}
        />
        <MWire
          points={[
            [124, 248],
            [124, 130],
            [432, 130],
            [432, 252],
          ]}
          color={WIRE_COLORS.gnd}
          label="GND"
          labelX={270}
          labelY={122}
        />
        <MWire
          points={[
            [124, 258],
            [124, 140],
            [432, 140],
            [432, 262],
          ]}
          color={WIRE_COLORS.dhtData}
          label="DATA → D2"
          labelX={280}
          labelY={132}
          animated
        />

        {/* Relay power + signal */}
        <MWire
          points={[
            [124, 268],
            [124, 150],
            [432, 150],
            [432, 498],
          ]}
          color={WIRE_COLORS.vcc5v}
          label="5V"
          labelX={290}
          labelY={142}
        />
        <MWire
          points={[
            [124, 278],
            [124, 160],
            [432, 160],
            [432, 508],
          ]}
          color={WIRE_COLORS.gnd}
          label="GND"
          labelX={300}
          labelY={152}
        />
        <MWire
          points={[
            [202, 394],
            [202, 380],
            [432, 380],
            [432, 498],
          ]}
          color={WIRE_COLORS.relaySignal}
          label="IN → D8"
          labelX={310}
          labelY={372}
          animated={climate.fanOn}
        />

        {/* Fan power via relay */}
        <MWire
          points={[
            [530, 465],
            [530, 360],
            [1180, 360],
            [1180, 378],
          ]}
          color={WIRE_COLORS.fanPower}
          label="NO→Fan+"
          labelX={820}
          labelY={352}
          animated={climate.fanOn}
        />
        <MWire
          points={[
            [124, 288],
            [124, 170],
            [1180, 170],
            [1180, 400],
          ]}
          color={WIRE_COLORS.gnd}
          label="Fan-→GND"
          labelX={600}
          labelY={162}
        />

        {/* LCD I2C */}
        <MWire
          points={[
            [254, 404],
            [254, 340],
            [720, 340],
            [720, 260],
          ]}
          color={WIRE_COLORS.i2cSda}
          label="SDA → A4"
          labelX={480}
          labelY={332}
        />
        <MWire
          points={[
            [267, 404],
            [267, 330],
            [710, 330],
            [710, 260],
          ]}
          color={WIRE_COLORS.i2cScl}
          label="SCL → A5"
          labelX={490}
          labelY={322}
        />
        <MWire
          points={[
            [124, 298],
            [124, 180],
            [720, 180],
            [720, 270],
          ]}
          color={WIRE_COLORS.vcc5v}
          label="5V"
          labelX={400}
          labelY={172}
        />
        <MWire
          points={[
            [124, 308],
            [124, 190],
            [730, 190],
            [730, 280],
          ]}
          color={WIRE_COLORS.gnd}
          label="GND"
          labelX={410}
          labelY={182}
        />

        {/* Extra sensors — clean bottom routing */}
        <MWire
          points={[
            [202, 394],
            [202, 620],
            [460, 620],
            [460, 680],
          ]}
          color="#95a5a6"
          label="PIR→D3"
          labelX={320}
          labelY={612}
        />
        <MWire
          points={[
            [189, 404],
            [189, 630],
            [580, 630],
            [580, 680],
          ]}
          color="#c0392b"
          label="Flame→A0"
          labelX={380}
          labelY={622}
        />
        <MWire
          points={[
            [176, 404],
            [176, 640],
            [700, 640],
            [700, 680],
          ]}
          color="#9b59b6"
          label="Gas→A1"
          labelX={440}
          labelY={632}
        />
        <MWire
          points={[
            [163, 404],
            [163, 650],
            [820, 650],
            [820, 680],
          ]}
          color="#3498db"
          label="Sound→A2"
          labelX={500}
          labelY={642}
        />
        <MWire
          points={[
            [150, 394],
            [150, 660],
            [940, 660],
            [940, 680],
          ]}
          color="#d4a054"
          label="Buzzer→D12"
          labelX={540}
          labelY={652}
        />

        {/* Logic box bottom-left */}
        <rect x="50" y="560" width="320" height="100" rx="8" fill="#0e0e11" stroke="#d4a054" strokeWidth="1" />
        <text x="68" y="582" fill="#d4a054" fontSize="11" fontWeight="bold">
          {t('circuit.logicTitle')}
        </text>
        <text x="68" y="602" fill="#9a9690" fontSize="9" fontFamily="monospace">
          {t('circuit.logicOn', { temp: CLIMATE_HARDWARE.fanOnTemp })}
        </text>
        <text x="68" y="618" fill="#9a9690" fontSize="9" fontFamily="monospace">
          {t('circuit.logicOff', { temp: CLIMATE_HARDWARE.fanOffTemp })}
        </text>
        <text x="68" y="634" fill="#9a9690" fontSize="9" fontFamily="monospace">
          {t('circuit.logicHyst')}
        </text>

        {/* Live values bottom-right */}
        <rect x="1280" y="780" width="280" height="48" rx="8" fill="#0e0e11" stroke="#5ec482" strokeWidth="1" />
        <text x="1300" y="810" fill="#5ec482" fontSize="11" fontFamily="monospace">
          {t('circuit.live', {
            temp: climate.temperature.toFixed(1),
            fan: climate.fanOn ? 'ON' : 'OFF',
            page: climate.lcdPage,
          })}
        </text>
          </svg>
        </div>
      </div>

      {selectedSensorId && <div className="circuit-selection-hint">{t('circuit.selected')}</div>}
    </div>
  );
}
