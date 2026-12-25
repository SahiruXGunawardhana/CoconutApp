import React, { useState } from 'react';
import { View, Text, ScrollView, Linking, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import PressableScale from '../components/PressableScale';
import FadeInView from '../components/FadeInView';
import PalmLogo from '../components/PalmLogo';
import BottomNav from '../components/BottomNav';
import useStatusBar from '../utils/useStatusBar';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';

// Official contact information verified from https://cri.gov.lk/
const CRI_INFO = {
  name: 'Coconut Research Institute (CRI)',
  country: 'Sri Lanka',
  address: 'Bandirippuwa Estate, Lunuwila, Sri Lanka',
  intro:
    'The national research institute dedicated to advancing sustainable coconut cultivation, crop protection, soil nutrition and improved coconut varieties in Sri Lanka.',
  primaryPhoneDisplay: '+94 31 225 5300',
  primaryPhoneHref: 'tel:+94312255300',
  extraPhones: [
    { display: '+94 31 226 2000', href: 'tel:+94312262000' },
    { display: '+94 31 226 2001', href: 'tel:+94312262001' },
  ],
  email: 'director@cri.gov.lk',
  emailHref: 'mailto:director@cri.gov.lk',
  websiteDisplay: 'cri.gov.lk',
  websiteHref: 'https://cri.gov.lk/',
  hoursWeekday: 'Monday – Friday · 8:30 AM – 4:15 PM',
  hoursWeekend: 'Saturday & Sunday · Closed',
  directionsHref: 'https://www.google.com/maps/search/?api=1&query=Coconut+Research+Institute+of+Sri+Lanka+Lunuwila',
};

export default function ContactCRIScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const [linkNotice, setLinkNotice] = useState('');

  const openExternal = async (url, fallbackMessage) => {
    setLinkNotice('');
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        setLinkNotice(fallbackMessage);
        return;
      }
      await Linking.openURL(url);
    } catch {
      setLinkNotice(fallbackMessage);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
      >
        <ScreenHeader
          overline="OFFICIAL SUPPORT · SRI LANKA"
          title="Contact CRI"
          subtitle="Get support from coconut farming experts"
          onBack={() => navigation.goBack()}
        />

        <View style={styles.pad}>
          {/* A. Institute Information */}
          <FadeInView>
            <View style={styles.instituteCard}>
              <View style={styles.instTop}>
                <View style={styles.emblem}>
                  <PalmLogo size={38} palm="#F3E6C9" accent="#D3AB68" />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.instName}>{CRI_INFO.name}</Text>
                  <View style={styles.locRow}>
                    <Ionicons name="location-outline" size={14} color={colors.green} />
                    <Text style={styles.locText}>{CRI_INFO.address}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.instIntro}>{CRI_INFO.intro}</Text>
            </View>
          </FadeInView>

          {linkNotice ? (
            <View style={styles.noticeBox}>
              <Ionicons name="information-circle-outline" size={18} color="#9A6414" />
              <Text style={styles.noticeText}>{linkNotice}</Text>
            </View>
          ) : null}

          {/* B. Contact Options */}
          <FadeInView delay={80} style={{ marginTop: 22 }}>
            <Text style={styles.sectionLabel}>DIRECT CONTACT</Text>

            {/* Phone Card */}
            <View style={styles.contactCard}>
              <PressableScale
                scaleTo={0.98}
                style={styles.contactMain}
                onPress={() =>
                  openExternal(
                    CRI_INFO.primaryPhoneHref,
                    'No phone dialer app was found on this device. You can dial +94 31 225 5300 directly.'
                  )
                }
              >
                <View style={[styles.iconTile, { backgroundColor: colors.mint }]}>
                  <Ionicons name="call-outline" size={22} color={colors.green} />
                </View>
                <View style={{ flex: 1, marginHorizontal: 13 }}>
                  <Text style={styles.contactLabel}>Phone Number</Text>
                  <Text style={styles.contactValue}>{CRI_INFO.primaryPhoneDisplay}</Text>
                  <Text style={styles.contactHint}>Tap to Call</Text>
                </View>
                <View style={styles.actionPill}>
                  <Ionicons name="call" size={15} color="#fff" />
                </View>
              </PressableScale>

              <View style={styles.extraRow}>
                <Text style={styles.extraLabel}>Additional lines:</Text>
                <View style={styles.extraPills}>
                  {CRI_INFO.extraPhones.map((p) => (
                    <Pressable
                      key={p.href}
                      onPress={() =>
                        openExternal(p.href, `Unable to open the dialer. Number: ${p.display}`)
                      }
                      style={styles.extraChip}
                    >
                      <Ionicons name="call-outline" size={12} color={colors.forest} />
                      <Text style={styles.extraChipText}>{p.display}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            {/* Email Card */}
            <PressableScale
              scaleTo={0.98}
              style={[styles.contactCard, styles.contactMain]}
              onPress={() =>
                openExternal(
                  CRI_INFO.emailHref,
                  `No email app was found on this device. Email address: ${CRI_INFO.email}`
                )
              }
            >
              <View style={[styles.iconTile, { backgroundColor: colors.goldSoft }]}>
                <Ionicons name="mail-outline" size={22} color="#9A6414" />
              </View>
              <View style={{ flex: 1, marginHorizontal: 13 }}>
                <Text style={styles.contactLabel}>Email Address</Text>
                <Text style={styles.contactValue}>{CRI_INFO.email}</Text>
                <Text style={styles.contactHint}>Tap to Email</Text>
              </View>
              <View style={[styles.actionPill, { backgroundColor: colors.forest }]}>
                <Ionicons name="mail" size={15} color="#fff" />
              </View>
            </PressableScale>

            {/* Official Website Card */}
            <PressableScale
              scaleTo={0.98}
              style={[styles.contactCard, styles.contactMain]}
              onPress={() =>
                openExternal(
                  CRI_INFO.websiteHref,
                  'Unable to open a web browser. Official website: https://cri.gov.lk'
                )
              }
            >
              <View style={[styles.iconTile, { backgroundColor: '#E8EFF5' }]}>
                <Ionicons name="globe-outline" size={22} color="#3A6482" />
              </View>
              <View style={{ flex: 1, marginHorizontal: 13 }}>
                <Text style={styles.contactLabel}>Official Website</Text>
                <Text style={styles.contactValue}>{CRI_INFO.websiteDisplay}</Text>
                <Text style={styles.contactHint}>Open Website</Text>
              </View>
              <View style={[styles.actionPill, { backgroundColor: colors.green }]}>
                <Ionicons name="open-outline" size={15} color="#fff" />
              </View>
            </PressableScale>
          </FadeInView>

          {/* C. Additional Information */}
          <FadeInView delay={150} style={{ marginTop: 14 }}>
            <Text style={styles.sectionLabel}>OFFICE HOURS & LOCATION</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={styles.miniIcon}>
                  <Ionicons name="time-outline" size={18} color={colors.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>Official Office Hours</Text>
                  <Text style={styles.infoLine}>{CRI_INFO.hoursWeekday}</Text>
                  <Text style={styles.infoMuted}>{CRI_INFO.hoursWeekend}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <View style={styles.miniIcon}>
                  <Ionicons name="map-outline" size={18} color={colors.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>Head Office Location</Text>
                  <Text style={styles.infoLine}>{CRI_INFO.address}</Text>
                  <Pressable
                    onPress={() =>
                      openExternal(
                        CRI_INFO.directionsHref,
                        'Unable to open maps on this device. Location: Bandirippuwa Estate, Lunuwila, Sri Lanka.'
                      )
                    }
                    style={styles.dirBtn}
                    hitSlop={8}
                  >
                    <Ionicons name="navigate-outline" size={14} color={colors.forest} />
                    <Text style={styles.dirBtnText}>Open Directions</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </FadeInView>
        </View>
      </ScrollView>

      <BottomNav active="contact" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  instituteCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 18,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.05)',
  },
  instTop: { flexDirection: 'row', alignItems: 'center' },
  emblem: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instName: { ...type.h3, fontSize: 16.5, color: colors.forest },
  locRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  locText: { ...type.caption, color: colors.textSecondary, marginLeft: 4, flex: 1 },
  instIntro: { ...type.body, color: colors.textSecondary, marginTop: 14, lineHeight: 21 },

  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.amberSoft,
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  noticeText: { ...type.caption, color: '#7A4D0D', marginLeft: 8, flex: 1 },

  sectionLabel: { ...type.overline, color: colors.textMuted, fontSize: 10.5, marginBottom: 10, marginLeft: 2 },

  contactCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    marginBottom: 12,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.04)',
  },
  contactMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  iconTile: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactLabel: { ...type.caption, color: colors.textSecondary, fontSize: 11.5 },
  contactValue: { fontFamily: fonts.extrabold, fontSize: 15.5, color: colors.text, marginTop: 1 },
  contactHint: { ...type.caption, fontFamily: fonts.bold, color: colors.green, fontSize: 11.5, marginTop: 2 },
  actionPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  extraRow: {
    paddingHorizontal: 15,
    paddingBottom: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  extraLabel: { ...type.caption, color: colors.textMuted, fontSize: 11, marginBottom: 6 },
  extraPills: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  extraChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    margin: 4,
  },
  extraChipText: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest, marginLeft: 5 },

  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    ...shadow.soft,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start' },
  miniIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 1,
  },
  infoTitle: { ...type.bodyStrong, fontFamily: fonts.bold, color: colors.text },
  infoLine: { ...type.caption, color: colors.textSecondary, marginTop: 3, fontSize: 13 },
  infoMuted: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 14 },
  dirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: colors.mint,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  dirBtnText: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest, marginLeft: 5 },
});
