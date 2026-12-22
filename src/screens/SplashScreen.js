import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PalmLogo, { FrondSvg } from '../components/PalmLogo';
import useStatusBar from '../utils/useStatusBar';
import { colors, gradients } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { researchMeta } from '../data/mockData';

const SPLASH_DURATION = 7500;

export default function SplashScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const logoIn = useRef(new Animated.Value(0)).current;
  const textIn = useRef(new Animated.Value(0)).current;
  const tagIn = useRef(new Animated.Value(0)).current;
  const footerIn = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.stagger(260, [
      Animated.spring(logoIn, { toValue: 1, useNativeDriver: true, speed: 6, bounciness: 8 }),
      Animated.timing(textIn, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(tagIn, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(footerIn, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.timing(ring, { toValue: 1, duration: 2400, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();

    const timer = setTimeout(() => {
      Animated.timing(exit, { toValue: 0, duration: 450, useNativeDriver: true }).start(() =>
        navigation.replace('Home')
      );
    }, SPLASH_DURATION);

    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [logoIn, textIn, tagIn, footerIn, ring, exit, navigation]);

  const rise = (v, d = 18) => ({
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [d, 0] }) }],
  });

  return (
    <Animated.View style={[styles.root, { opacity: exit }]}>
      <LinearGradient colors={gradients.splash} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />

      {/* botanical texture */}
      <FrondSvg size={340} opacity={0.09} rotate={25} mirror style={[styles.frond, { top: -70, right: -110 }]} />
      <FrondSvg size={300} opacity={0.07} rotate={-25} style={[styles.frond, { top: 120, left: -120 }]} />
      <FrondSvg size={360} opacity={0.08} rotate={160} style={[styles.frond, { bottom: -120, right: -140 }]} />
      <FrondSvg size={260} opacity={0.06} rotate={190} mirror style={[styles.frond, { bottom: 40, left: -110 }]} />

      <View style={styles.center}>
        <View style={styles.logoWrap}>
          <Animated.View
            style={[
              styles.ring,
              {
                opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
                transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.7] }) }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.logoCircle,
              { opacity: logoIn, transform: [{ scale: logoIn.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] },
            ]}
          >
            <PalmLogo size={104} />
          </Animated.View>
        </View>

        <Animated.View style={[{ alignItems: 'center' }, rise(textIn)]}>
          <Text style={styles.brand}>
            CocoPulse <Text style={{ color: colors.gold }}>AI</Text>
          </Text>
        </Animated.View>

        <Animated.View style={[{ alignItems: 'center' }, rise(tagIn, 12)]}>
          <Text style={styles.tagline}>Intelligent Farming. Healthier Palms.</Text>
          <View style={styles.divider} />
          <Text style={styles.description}>AI-Powered Coconut Farming Intelligence</Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 26 }, { opacity: footerIn }]}>
        <View style={styles.protoPill}>
          <View style={styles.protoDot} />
          <Text style={styles.protoText}>RESEARCH PROTOTYPE</Text>
        </View>
        <Text style={styles.group}>{researchMeta.group} · Coconut Research Institute demonstration</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.forestDeep },
  frond: { position: 'absolute' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  logoWrap: { width: 170, height: 170, alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  ring: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  logoCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(243,230,201,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontFamily: fonts.extrabold, fontSize: 38, color: '#FFFFFF', letterSpacing: -1 },
  tagline: { ...type.h3, color: '#F3E6C9', marginTop: 10, textAlign: 'center', letterSpacing: 0.2 },
  divider: { width: 36, height: 2, borderRadius: 1, backgroundColor: colors.gold, marginVertical: 16, opacity: 0.8 },
  description: { ...type.body, color: 'rgba(255,255,255,0.68)', textAlign: 'center' },
  footer: { alignItems: 'center' },
  protoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(211,171,104,0.5)',
    backgroundColor: 'rgba(211,171,104,0.1)',
  },
  protoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold, marginRight: 8 },
  protoText: { fontFamily: fonts.bold, fontSize: 10.5, letterSpacing: 1.6, color: colors.gold },
  group: { ...type.caption, color: 'rgba(255,255,255,0.45)', marginTop: 10, textAlign: 'center' },
});
