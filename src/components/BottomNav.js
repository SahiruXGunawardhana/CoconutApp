import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PressableScale from './PressableScale';
import InfoModal from './InfoModal';
import CocoGuideAvatar from './advisory/CocoGuideAvatar';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { researchMeta } from '../data/mockData';

const items = [
  { id: 'home', label: 'Home', icon: 'home-outline', iconActive: 'home' },
  { id: 'contact', label: 'Contact CRI', icon: 'call-outline', iconActive: 'call' },
  { id: 'advisor', label: 'AI Advisor', isChatbot: true },
  { id: 'profile', label: 'Profile', icon: 'person-outline', iconActive: 'person' },
];

export default function BottomNav({ active = 'home' }) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [profileOpen, setProfileOpen] = useState(false);

  const effectiveActive = profileOpen ? 'profile' : active;

  const handle = (id) => {
    if (id === 'home') {
      if (active !== 'home') {
        navigation.popTo('Home');
      }
    } else if (id === 'contact') {
      if (active !== 'contact') {
        navigation.navigate('ContactCRI');
      }
    } else if (id === 'advisor') {
      if (active !== 'advisor') {
        navigation.navigate('AdvisoryHome');
      }
    } else if (id === 'profile') {
      setProfileOpen(true);
    }
  };

  return (
    <>
      <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <View style={styles.bar}>
          {items.map((it) => {
            const isActive = it.id === effectiveActive;
            return (
              <PressableScale
                key={it.id}
                onPress={() => handle(it.id)}
                style={[styles.item, isActive && styles.itemActive]}
                scaleTo={0.92}
                accessibilityLabel={it.label}
              >
                {it.isChatbot ? (
                  <CocoGuideAvatar size={22} variant={isActive ? 'light' : 'forest'} />
                ) : (
                  <Ionicons
                    name={isActive ? it.iconActive : it.icon}
                    size={21}
                    color={isActive ? colors.white : colors.textSecondary}
                  />
                )}
                {isActive ? (
                  <Text style={styles.activeLabel} numberOfLines={1}>
                    {it.label}
                  </Text>
                ) : null}
              </PressableScale>
            );
          })}
        </View>
      </View>

      <InfoModal
        visible={profileOpen}
        onClose={() => setProfileOpen(false)}
        icon="person-circle-outline"
        badge="Demo profile"
        badgeTone="gold"
        title="Demo Farmer"
        message="This is a lightweight sample profile. The prototype has no accounts, sign-in or stored data."
        footnote="Prototype v0.1 · All data shown is simulated."
        actionLabel="Close"
      >
        <View style={styles.profileList}>
          <ProfileRow icon="people-outline" label="Research group" value={researchMeta.group} />
          <ProfileRow icon="git-branch-outline" label="Builds on" value={`${researchMeta.builtOn} research`} />
          <ProfileRow icon="location-outline" label="Sample region" value="Demo region, Sri Lanka" />
        </View>
      </InfoModal>
    </>
  );
}

function ProfileRow({ icon, label, value }) {
  return (
    <View style={styles.profileRow}>
      <View style={styles.profileIcon}>
        <Ionicons name={icon} size={17} color={colors.green} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.profileLabel}>{label}</Text>
        <Text style={styles.profileValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18 },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 30,
    padding: 7,
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0B2A22',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 14,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.05)',
  },
  item: {
    height: 48,
    minWidth: 48,
    borderRadius: 24,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemActive: { backgroundColor: colors.forest, paddingHorizontal: 16 },
  activeLabel: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.white, marginLeft: 7 },
  profileList: { marginTop: 18, backgroundColor: '#F7F9F6', borderRadius: 18, padding: 14 },
  profileRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7 },
  profileIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  profileLabel: { ...type.caption, color: colors.textSecondary },
  profileValue: { ...type.bodyStrong, color: colors.text },
});
