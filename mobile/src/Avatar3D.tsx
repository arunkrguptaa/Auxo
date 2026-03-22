import { useEffect, useRef } from 'react';
import { View, StyleSheet, Platform, Image, Animated } from 'react-native';

interface Avatar3DProps {
    isSpeaking: boolean;
    size?: number;
}

export default function Avatar3D({ isSpeaking, size = 200 }: Avatar3DProps) {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (isSpeaking) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.05, duration: 350, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 0.97, duration: 350, useNativeDriver: true }),
                ])
            ).start();
        } else {
            pulseAnim.stopAnimation();
            Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
        }
    }, [isSpeaking]);

    if (Platform.OS === 'web') {
        return <HologramAvatar isSpeaking={isSpeaking} size={size} pulseAnim={pulseAnim} />;
    }

    return (
        <Animated.View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, transform: [{ scale: pulseAnim }] }, isSpeaking && styles.ringSpeaking]}>
            <Image source={require('../assets/dr_aria.png')} style={{ width: size, height: size, borderRadius: size / 2 }} />
        </Animated.View>
    );
}

function HologramAvatar({ isSpeaking, size, pulseAnim }: { isSpeaking: boolean; size: number; pulseAnim: Animated.Value }) {
    const isSpeakingRef = useRef(isSpeaking);
    const rendererRef = useRef<any>(null);
    const animFrameRef = useRef<number>(0);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        isSpeakingRef.current = isSpeaking;
    }, [isSpeaking]);

    useEffect(() => {
        if (!containerRef.current || typeof window === 'undefined') return;

        import('three').then((THREE) => {
            const container = containerRef.current!;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
            camera.position.set(0, 0, 3.5);

            const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(size, size);
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.setClearColor(0x000000, 0);
            container.appendChild(renderer.domElement);
            rendererRef.current = renderer;

            // === Lighting ===
            scene.add(new THREE.AmbientLight(0xffffff, 0.3));
            const key = new THREE.DirectionalLight(0x88aaff, 1.5);
            key.position.set(2, 3, 4);
            scene.add(key);
            const rim = new THREE.DirectionalLight(0x22d3ee, 0.8);
            rim.position.set(-2, 0, -3);
            scene.add(rim);

            // === Outer rotating rings ===
            const rings: THREE.Mesh[] = [];
            const ringConfigs = [
                { r: 1.2, tube: 0.008, color: 0x22d3ee, opacity: 0.7, speed: 0.5, tiltX: 0.3, tiltZ: 0 },
                { r: 1.0, tube: 0.012, color: 0x60a5fa, opacity: 0.6, speed: -0.7, tiltX: 0, tiltZ: 0.5 },
                { r: 1.4, tube: 0.006, color: 0xa78bfa, opacity: 0.5, speed: 0.3, tiltX: -0.4, tiltZ: 0.3 },
            ];
            for (const cfg of ringConfigs) {
                const geo = new THREE.TorusGeometry(cfg.r, cfg.tube, 16, 120);
                const mat = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: cfg.opacity });
                const mesh = new THREE.Mesh(geo, mat);
                mesh.rotation.x = cfg.tiltX;
                mesh.rotation.z = cfg.tiltZ;
                mesh.userData = { speed: cfg.speed, mat };
                rings.push(mesh);
                scene.add(mesh);
            }

            // === Floating particles ===
            const pGeo = new THREE.BufferGeometry();
            const pCount = 200;
            const pPos = new Float32Array(pCount * 3);
            for (let i = 0; i < pCount; i++) {
                const a = (i / pCount) * Math.PI * 2;
                const r = 1.1 + (Math.random() - 0.5) * 0.5;
                const ry = [0, 1.0, 1.4][i % 3];
                pPos[i * 3] = Math.cos(a) * r * ry;
                pPos[i * 3 + 1] = (Math.random() - 0.5) * 0.6;
                pPos[i * 3 + 2] = Math.sin(a) * r * ry;
            }
            pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
            const pMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.022, transparent: true, opacity: 0.8 });
            const particles = new THREE.Points(pGeo, pMat);
            scene.add(particles);

            // === Scanline plane (holographic ground) ===
            const scanGeo = new THREE.PlaneGeometry(2.6, 0.006);
            const scanMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5 });
            const scanlines: THREE.Mesh[] = [];
            for (let i = 0; i < 8; i++) {
                const sl = new THREE.Mesh(scanGeo, scanMat.clone());
                sl.position.y = -1.2 + i * 0.35;
                sl.rotation.x = 0;
                scanlines.push(sl);
                scene.add(sl);
            }

            let t = 0;

            const animate = () => {
                animFrameRef.current = requestAnimationFrame(animate);
                t += 0.016;
                const speaking = isSpeakingRef.current;

                // Rings spin and pulse during speaking
                rings.forEach((ring, i) => {
                    ring.rotation.y += ring.userData.speed * 0.01;
                    ring.rotation.x += ring.userData.speed * 0.004;
                    if (speaking) {
                        (ring.userData.mat as THREE.MeshBasicMaterial).opacity =
                            0.5 + Math.sin(t * 6 + i) * 0.4;
                        ring.scale.setScalar(1 + Math.sin(t * 7 + i) * 0.04);
                    } else {
                        (ring.userData.mat as THREE.MeshBasicMaterial).opacity = 0.5;
                        ring.scale.setScalar(1);
                    }
                });

                // Particles orbit
                particles.rotation.y += speaking ? 0.012 : 0.004;
                pMat.opacity = speaking ? 0.9 + Math.sin(t * 8) * 0.1 : 0.7;

                // Scanlines drift upward
                scanlines.forEach((sl, i) => {
                    (sl.material as THREE.MeshBasicMaterial).opacity = speaking
                        ? 0.2 + Math.sin(t * 4 + i * 0.7) * 0.25
                        : 0.1 + Math.sin(t * 1.5 + i) * 0.06;
                });

                renderer.render(scene, camera);
            };
            animate();
        });

        return () => {
            cancelAnimationFrame(animFrameRef.current);
            if (rendererRef.current) {
                rendererRef.current.dispose();
                const c = rendererRef.current.domElement;
                if (c?.parentNode) c.parentNode.removeChild(c);
            }
        };
    }, [size]);

    return (
        <Animated.View style={[{ transform: [{ scale: pulseAnim }] }]}>
            {/* WebGL holographic rings rendered behind the photo */}
            <View style={{ position: 'absolute', top: -((size * 0.6) / 2), left: -((size * 0.6) / 2) }}>
                {/* @ts-ignore */}
                <div ref={containerRef} style={{ width: size * 1.6, height: size * 1.6 }} />
            </View>

            {/* The real Dr. Aria photo on top */}
            <View
                style={[
                    styles.photoRing,
                    { width: size, height: size, borderRadius: size / 2 },
                    isSpeaking && styles.photoRingSpeaking,
                ]}
            >
                <Image
                    source={require('../assets/dr_aria.png')}
                    style={{ width: size, height: size, borderRadius: size / 2 }}
                />
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    ring: {
        borderWidth: 3,
        borderColor: 'rgba(100, 149, 237, 0.5)',
        overflow: 'hidden',
    },
    ringSpeaking: {
        borderColor: '#22d3ee',
    },
    photoRing: {
        borderWidth: 3,
        borderColor: 'rgba(100, 160, 255, 0.6)',
        overflow: 'hidden',
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 20,
    },
    photoRingSpeaking: {
        borderColor: '#22d3ee',
        shadowColor: '#22d3ee',
    },
});
