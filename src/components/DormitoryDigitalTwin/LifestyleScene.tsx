import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls } from '@react-three/drei';
import type { Group } from 'three';
import { SENSOR_CONFIGS } from '../../config/sensors';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import type { SensorStatus } from '../../types';

const STATUS_COLORS: Record<SensorStatus, string> = {
  normal: '#5ec482',
  watching: '#7eb8da',
  warning: '#d4a054',
  alarm: '#e85a5a',
  muted: '#888888',
};

function FanPropeller() {
  return (
    <group>
      <mesh rotation={[0, 0, 0]}>
        <boxGeometry args={[0.32, 0.04, 0.08]} />
        <meshStandardMaterial color="#888" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.32, 0.04, 0.08]} />
        <meshStandardMaterial color="#888" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

function AnimatedDeskFan({ position, spinning }: { position: [number, number, number]; spinning: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ref.current && spinning) ref.current.rotation.z += delta * 10;
  });
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.04, 16]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <group ref={ref} position={[0, 0.08, 0]}>
        <FanPropeller />
      </group>
    </group>
  );
}

function SensorNode({
  id,
  position,
  status,
  selected,
  onSelect,
}: {
  id: string;
  position: [number, number, number];
  status: SensorStatus;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const color = STATUS_COLORS[status];
  const isAlert = status === 'alarm' || status === 'warning';
  const config = SENSOR_CONFIGS.find((s) => s.id === id);

  return (
    <group position={position}>
      <mesh
        scale={selected ? 1.5 : 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isAlert ? 1.8 : selected ? 1.2 : 0.7}
        />
      </mesh>
      {isAlert && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
          <ringGeometry args={[0.22, 0.38, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.45} />
        </mesh>
      )}
      {config && (
        <Html position={[0, 0.35, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <span
            style={{
              fontSize: '10px',
              fontFamily: 'monospace',
              color: selected ? '#d4a054' : '#c8c4bc',
              whiteSpace: 'nowrap',
              textShadow: '0 1px 3px #000',
            }}
          >
            {config.shortName}
          </span>
        </Html>
      )}
    </group>
  );
}

function RoomShell({ lightOn, fanOn, doorOpen }: { lightOn: boolean; fanOn: boolean; doorOpen: boolean }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 5]} />
        <meshStandardMaterial color="#2e2820" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[5.8, 4.8]} />
        <meshStandardMaterial color="#3a3428" roughness={0.75} />
      </mesh>

      <mesh position={[0, 1.35, -2.4]} receiveShadow castShadow>
        <boxGeometry args={[6, 2.7, 0.12]} />
        <meshStandardMaterial color="#4a4438" roughness={0.8} />
      </mesh>
      <mesh position={[-2.95, 1.35, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.12, 2.7, 5]} />
        <meshStandardMaterial color="#423c34" roughness={0.8} />
      </mesh>
      <mesh position={[2.95, 1.35, -0.3]} receiveShadow castShadow>
        <boxGeometry args={[0.12, 2.7, 3.8]} />
        <meshStandardMaterial color="#423c34" roughness={0.8} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.7, 0]}>
        <planeGeometry args={[6, 5]} />
        <meshStandardMaterial color="#353028" roughness={0.9} side={2} />
      </mesh>
      <mesh position={[0, 0.08, -2.34]}>
        <boxGeometry args={[5.8, 0.08, 0.04]} />
        <meshStandardMaterial color="#5a4e3a" />
      </mesh>

      <group position={[-1.6, 0.2, 0.9]}>
        <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
          <boxGeometry args={[1.5, 0.24, 2.1]} />
          <meshStandardMaterial color="#5a5548" />
        </mesh>
        <mesh castShadow position={[0, 0.32, -0.95]}>
          <boxGeometry args={[1.5, 0.55, 0.14]} />
          <meshStandardMaterial color="#6a6558" />
        </mesh>
        <mesh castShadow position={[-0.35, 0.32, 0.2]}>
          <boxGeometry args={[0.55, 0.12, 0.45]} />
          <meshStandardMaterial color="#4a6080" />
        </mesh>
        <mesh castShadow position={[0.35, 0.3, 0.15]}>
          <boxGeometry args={[0.5, 0.08, 0.55]} />
          <meshStandardMaterial color="#e8e4dc" />
        </mesh>
      </group>

      <group position={[1.3, 0, 0.4]}>
        <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
          <boxGeometry args={[1.3, 0.06, 0.75]} />
          <meshStandardMaterial color="#6a5e4a" />
        </mesh>
        {[[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]].map(([x, z], i) => (
          <mesh key={i} castShadow position={[x, 0.36, z]}>
            <boxGeometry args={[0.06, 0.72, 0.06]} />
            <meshStandardMaterial color="#4a4030" />
          </mesh>
        ))}
        <mesh castShadow position={[0, 1.05, -0.05]}>
          <boxGeometry args={[0.55, 0.38, 0.04]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0, 0.88, -0.05]}>
          <boxGeometry args={[0.48, 0.3, 0.02]} />
          <meshStandardMaterial color="#1a4060" emissive="#0a2040" emissiveIntensity={0.4} />
        </mesh>
        <mesh castShadow position={[0, 0.82, -0.05]}>
          <boxGeometry args={[0.12, 0.08, 0.06]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <mesh castShadow position={[0.45, 0.78, 0.2]}>
          <boxGeometry args={[0.12, 0.04, 0.18]} />
          <meshStandardMaterial color="#2980b9" />
        </mesh>
        <mesh position={[0.45, 0.82, 0.2]}>
          <boxGeometry args={[0.06, 0.08, 0.06]} />
          <meshStandardMaterial color="#1a5276" />
        </mesh>
        <AnimatedDeskFan position={[-0.4, 0.78, 0.15]} spinning={fanOn} />
      </group>

      <group position={[2.88, 1.5, -0.4]}>
        <mesh>
          <boxGeometry args={[0.06, 1.3, 1.6]} />
          <meshStandardMaterial color="#5a5048" />
        </mesh>
        <mesh position={[-0.02, 0, 0]}>
          <boxGeometry args={[0.02, 1.15, 1.45]} />
          <meshStandardMaterial
            color="#6090c0"
            emissive="#4080b0"
            emissiveIntensity={0.6}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      <group position={[-0.2, 0, 2.35]}>
        <mesh position={[0, 0.95, -0.02]}>
          <boxGeometry args={[1.05, 2.05, 0.08]} />
          <meshStandardMaterial color="#4a4030" />
        </mesh>
        <group rotation={[0, doorOpen ? -Math.PI / 2.2 : 0, 0]} position={[-0.48, 0, 0]}>
          <mesh castShadow position={[0.48, 0.95, 0]}>
            <boxGeometry args={[0.95, 1.9, 0.06]} />
            <meshStandardMaterial color={doorOpen ? '#6a5a48' : '#5a4a38'} />
          </mesh>
          <mesh position={[0.86, 0.95, 0.04]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#d4a054" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      </group>

      <group position={[0, 2.65, 0.3]}>
        <mesh>
          <cylinderGeometry args={[0.015, 0.015, 0.5, 8]} />
          <meshStandardMaterial color="#555" metalness={0.7} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshStandardMaterial
            color={lightOn ? '#ffe8c0' : '#444'}
            emissive={lightOn ? '#d4a054' : '#111'}
            emissiveIntensity={lightOn ? 2 : 0.05}
          />
        </mesh>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.18, 0.12, 0.06, 20]} />
          <meshStandardMaterial color={lightOn ? '#ddd' : '#333'} />
        </mesh>
      </group>
      {lightOn && (
        <>
          <pointLight position={[0, 2.4, 0.3]} intensity={1.8} color="#ffe8c0" distance={7} castShadow />
          <pointLight position={[0, 1.2, 0]} intensity={0.35} color="#ffe8c0" distance={5} />
        </>
      )}
    </group>
  );
}

export function LifestyleScene() {
  const {
    sensors,
    selectedSensorId,
    selectSensor,
    lightOn,
    climate,
    noiseDb,
    alarmActive,
    doorOpen,
  } = useSystem();
  const { t } = useI18n();

  const flameAlert = sensors.flame?.status === 'alarm';

  return (
    <>
      <OrbitControls
        enablePan
        enableZoom
        minDistance={3}
        maxDistance={14}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, 1.1, 0]}
        autoRotate
        autoRotateSpeed={0.3}
      />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 10, 5]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 6, -2]} intensity={0.25} color="#8090b0" />
      <Environment preset="apartment" />

      <RoomShell lightOn={lightOn} fanOn={climate.fanOn} doorOpen={doorOpen} />

      {SENSOR_CONFIGS.map((node) => (
        <SensorNode
          key={node.id}
          id={node.id}
          position={[node.locationInDorm.x, node.locationInDorm.y, node.locationInDorm.z]}
          status={sensors[node.id]?.status ?? 'watching'}
          selected={selectedSensorId === node.id}
          onSelect={selectSensor}
        />
      ))}

      <Html position={[-2.7, 1.6, 0.5]} transform distanceFactor={6} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            background: 'rgba(8,8,12,0.92)',
            border: '1px solid rgba(212,160,84,0.35)',
            borderRadius: '8px',
            padding: '8px 12px',
            minWidth: '120px',
            fontFamily: 'monospace',
            fontSize: '11px',
            color: '#e8e6e3',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ color: '#d4a054', marginBottom: '4px', fontSize: '9px' }}>{t('hud.panelTitle')}</div>
          <div>T: {climate.temperature.toFixed(1)}°C</div>
          <div>H: {climate.humidity}%</div>
          <div>Fan: {climate.fanOn ? 'ON' : 'OFF'}</div>
          <div>Noise: {noiseDb} dB</div>
        </div>
      </Html>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} blur={2} scale={8} far={4} />

      {alarmActive && <pointLight position={[0, 2, 0]} intensity={2.5} color="#e85a5a" distance={8} />}
      {flameAlert && <pointLight position={[2, 1.5, -1]} intensity={1.5} color="#e85a5a" distance={4} />}
    </>
  );
}
