import React, { useState } from 'react';
import { View, Text, ScrollView, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import FadeInView from '../../components/FadeInView';
import ReferralSummaryCard from '../../components/advisory/ReferralSummaryCard';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import { buildShareableReferralText } from '../../utils/advisoryDemoHelpers';

export default function AdvisoryReferralScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const referral = route.params?.referral;
  const fromHome = Boolean(route.params?.fromHome);
  const [shareNote, setShareNote] = useState('');

  if (!referral) return null;

  const isHigh = referral.riskLevel === 'high';

  const handleShare = async () => {
    try {
      const message = buildShareableReferralText(referral);
      const res = await Share.share({
        title: `CocoPulse AI Demo Referral (${referral.referenceId})`,
        message,
      });
      if (res.action === Share.sharedAction) {
        setShareNote('Referral summary opened in Android share sheet.');
      }
    } catch {
      setShareNote('Unable to open the share sheet on this device.');
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
        <ScreenHeader
          title="Expert Referral"
          subtitle="Getting the right agricultural support"
          onBack={() => navigation.goBack()}
          right={<StatusBadge label="Demo Referral" tone="gold" icon="flask-outline" />}
          compact
        />

        <View style={styles.pad}>
          {/* Calm Status Card */}
          <FadeInView>
            <View style={[styles.statusCard, isHigh ? styles.statusHigh : styles.statusAmber]}>
              <View style={[styles.statusIcon, { backgroundColor: isHigh ? '#C94B3E' : '#D99326' }]}>
                <Ionicons name={isHigh ? 'shield-half-outline' : 'people-outline'} size={24} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.statusHeading, { color: isHigh ? '#8A281E' : '#7A4D0D' }]}>
                  {referral.headline || 'Expert Assistance Recommended'}
                </Text>
                <Text style={styles.statusSub}>{referral.subtitle}</Text>
              </View>
            </View>
          </FadeInView>

          {/* Structured Referral Summary */}
          <FadeInView delay={80} style={{ marginTop: 18 }}>
            <ReferralSummaryCard referral={referral} />
          </FadeInView>

          {/* Consult a Coconut Development Officer (No fabricated phone numbers) */}
          <FadeInView delay={140} style={{ marginTop: 18 }}>
            <View style={styles.contactCard}>
              <View style={styles.contactHead}>
                <View style={styles.contactIcon}>
                  <Ionicons name="business-outline" size={20} color={colors.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactTitle}>Consult a Coconut Development Officer</Text>
                  <Text style={styles.contactSub}>Authorized CRI / CCB agricultural support</Text>
                </View>
              </View>
              <Text style={styles.contactBody}>
                Please contact an authorized agricultural officer for professional assessment.
              </Text>
              <View style={styles.directoryNote}>
                <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.directoryNoteText}>
                  Officer directory and direct call features are not connected in this prototype. Use "Share Referral Summary" below to send your notes manually.
                </Text>
              </View>
            </View>
          </FadeInView>

          {/* Actions */}
          <View style={{ marginTop: 22 }}>
            {shareNote ? (
              <View style={styles.shareToast}>
                <Ionicons name="checkmark-circle" size={16} color={colors.green} />
                <Text style={styles.shareToastText}>{shareNote}</Text>
              </View>
            ) : null}

            <PrimaryButton label="Share Referral Summary" icon="share-social-outline" onPress={handleShare} />

            {!fromHome ? (
              <PrimaryButton
                label="Back to Chat"
                icon="chatbubbles-outline"
                iconRight={false}
                variant="secondary"
                style={{ marginTop: 12 }}
                onPress={() => navigation.goBack()}
              />
            ) : null}

            <PrimaryButton
              label="Ask Another Question"
              icon="refresh-outline"
              iconRight={false}
              variant="outline"
              style={{ marginTop: 12 }}
              onPress={() => navigation.popTo('AdvisoryHome')}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1.5,
    ...shadow.soft,
  },
  statusHigh: { backgroundColor: '#FCECE9', borderColor: '#F1BDB5' },
  statusAmber: { backgroundColor: '#FDF4E3', borderColor: '#F0D39A' },
  statusIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  statusHeading: { fontFamily: fonts.extrabold, fontSize: 16.5, lineHeight: 22 },
  statusSub: { ...type.caption, color: colors.text, marginTop: 4, lineHeight: 18 },

  contactCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    ...shadow.soft,
  },
  contactHead: { flexDirection: 'row', alignItems: 'center' },
  contactIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contactTitle: { ...type.h3, color: colors.text },
  contactSub: { ...type.caption, color: colors.textSecondary, marginTop: 1 },
  contactBody: { ...type.bodyStrong, color: colors.forest, marginTop: 12 },
  directoryNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 11,
    marginTop: 10,
  },
  directoryNoteText: { ...type.caption, color: colors.textSecondary, marginLeft: 8, flex: 1, fontSize: 11.5, lineHeight: 17 },

  shareToast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 11,
    marginBottom: 12,
  },
  shareToastText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest, marginLeft: 8, flex: 1 },
});
