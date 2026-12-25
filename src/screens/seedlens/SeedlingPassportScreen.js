import React, { useState } from 'react';
import { View, Text, ScrollView, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import FadeInView from '../../components/FadeInView';
import SeedlingPassportCard from '../../components/seedlens/SeedlingPassportCard';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import { SEEDLENS_STRINGS } from '../../data/seedLensDemoData';
import { savePassportLocally, buildShareablePassportText } from '../../utils/seedLensHelpers';

export default function SeedlingPassportScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const record = route.params?.record;
  const readOnlyBuyer = Boolean(route.params?.readOnlyBuyer);

  const [savedNotice, setSavedNotice] = useState('');
  const [shareNotice, setShareNotice] = useState('');

  if (!record) return null;

  const handleSave = async () => {
    const res = await savePassportLocally(record);
    if (res.ok) {
      setSavedNotice(
        res.persisted
          ? 'Demonstration passport saved to local device storage.'
          : 'Demonstration passport saved for this session.'
      );
    }
  };

  const handleShare = async () => {
    try {
      const message = buildShareablePassportText(record);
      const res = await Share.share({
        title: `SeedLens Passport ${record.passportId} (Demo)`,
        message,
      });
      if (res.action === Share.sharedAction) {
        setShareNotice('Passport text summary opened in Android share sheet.');
      }
    } catch {
      setShareNotice('Unable to open the share sheet on this device.');
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
        <ScreenHeader
          title="Seedling Passport"
          subtitle="Your Seedling's Digital Record"
          onBack={() => navigation.goBack()}
          compact
        >
          <View style={{ marginTop: 12 }}>
            <StatusBadge label={SEEDLENS_STRINGS.en.passportBadge} tone="gold" icon="flask-outline" />
          </View>
        </ScreenHeader>

        <View style={styles.pad}>
          {readOnlyBuyer ? (
            <FadeInView>
              <View style={styles.buyerBanner}>
                <Ionicons name="qr-code-outline" size={18} color={colors.green} />
                <Text style={styles.buyerText}>
                  Scanned in read-only buyer view. This demonstration record is not independently CRI certified.
                </Text>
              </View>
            </FadeInView>
          ) : null}

          <FadeInView delay={60}>
            <SeedlingPassportCard record={record} readOnlyBuyer={readOnlyBuyer} />
          </FadeInView>

          {/* Actions */}
          <View style={{ marginTop: 22 }}>
            {savedNotice ? (
              <View style={styles.toast}>
                <Ionicons name="checkmark-circle" size={17} color={colors.green} />
                <Text style={styles.toastText}>{savedNotice}</Text>
              </View>
            ) : null}
            {shareNotice ? (
              <View style={styles.toast}>
                <Ionicons name="share-social-outline" size={17} color={colors.green} />
                <Text style={styles.toastText}>{shareNotice}</Text>
              </View>
            ) : null}

            {!readOnlyBuyer ? (
              <PrimaryButton
                label={savedNotice ? 'Passport Saved Locally' : 'Save Passport'}
                icon={savedNotice ? 'checkmark-circle' : 'bookmark-outline'}
                onPress={handleSave}
              />
            ) : null}

            <PrimaryButton
              label="Share Passport Details"
              icon="share-social-outline"
              variant={readOnlyBuyer ? 'primary' : 'secondary'}
              style={{ marginTop: readOnlyBuyer ? 0 : 12 }}
              onPress={handleShare}
            />

            <View style={styles.navPair}>
              <PressableScale
                scaleTo={0.97}
                style={styles.navBtn}
                onPress={() => navigation.navigate('SeedlingScan', { resetStamp: Date.now() })}
              >
                <Ionicons name="scan-outline" size={17} color={colors.forest} />
                <Text style={styles.navBtnText}>Scan Another Seedling</Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                style={[styles.navBtn, { marginLeft: 10 }]}
                onPress={() => navigation.popTo('SeedLensHome')}
              >
                <Ionicons name="home-outline" size={17} color={colors.forest} />
                <Text style={styles.navBtnText}>Back to SeedLens</Text>
              </PressableScale>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  buyerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.mintDeep,
  },
  buyerText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest, marginLeft: 9, flex: 1, lineHeight: 17 },

  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 11,
    marginBottom: 10,
  },
  toastText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest, marginLeft: 8, flex: 1 },

  navPair: { flexDirection: 'row', marginTop: 12 },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  navBtnText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.forest, marginLeft: 6 },
});
