import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  Phone,
  Heart,
  Shield,
  Clock,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react-native';
import { useTheme } from '@/store/theme-store';
import {
  CRISIS_COUNTRIES,
  CATEGORY_LABELS,
  type CrisisContact,
  type CrisisCountry,
} from '@/data/crisis-contacts';

const P = {
  danger: '#B33A3A',
  dangerDark: '#8B2828',
  dangerLight: '#E85C5C',
  cream: '#FAF7F0',
  white: '#FFFFFF',
  charcoal: '#1A2218',
  mid: '#5B7265',
  forest: '#1A4A34',
};

function callNumber(contact: CrisisContact) {
  const tel = contact.phone.replace(/\s/g, '');
  Alert.alert(
    `Call ${contact.phoneDisplay}?`,
    `${contact.name}\n\n${contact.description}`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Call now',
        onPress: () => {
          Linking.openURL(`tel:${tel}`).catch(() => {
            Alert.alert('Could not open phone', 'Please dial the number manually.');
          });
        },
      },
    ]
  );
}

function ContactRow({
  contact,
  isDarkMode,
  cardBg,
  borderColor,
  txtPrim,
  txtSec,
}: {
  contact: CrisisContact;
  isDarkMode: boolean;
  cardBg: string;
  borderColor: string;
  txtPrim: string;
  txtSec: string;
}) {
  const categoryLabel = CATEGORY_LABELS[contact.category];

  return (
    <TouchableOpacity
      onPress={() => callNumber(contact)}
      activeOpacity={0.88}
      style={[styles.contactRow, { backgroundColor: cardBg, borderColor }]}
    >
      <LinearGradient
        colors={
          contact.category === 'emergency'
            ? [P.danger, P.dangerLight]
            : [P.forest, '#3E8B6A']
        }
        style={styles.contactIcon}
      >
        <Phone size={18} color={P.white} strokeWidth={2.5} />
      </LinearGradient>

      <View style={styles.contactBody}>
        <View style={styles.contactTop}>
          <Text style={[styles.contactName, { color: txtPrim }]} numberOfLines={1}>
            {contact.name}
          </Text>
          {contact.tollFree ? (
            <View style={[styles.freePill, { backgroundColor: isDarkMode ? '#2A7A50' + '33' : '#2A7A5018' }]}>
              <Text style={styles.freePillText}>Toll-free</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.contactDesc, { color: txtSec }]} numberOfLines={2}>
          {contact.description}
        </Text>
        <View style={styles.contactMeta}>
          <Text style={styles.contactPhone}>{contact.phoneDisplay}</Text>
          {contact.available ? (
            <>
              <Text style={[styles.contactDot, { color: txtSec }]}>·</Text>
              <Clock size={11} color={txtSec} strokeWidth={2} />
              <Text style={[styles.contactAvail, { color: txtSec }]}>{contact.available}</Text>
            </>
          ) : null}
        </View>
        <Text style={[styles.contactCat, { color: txtSec }]}>{categoryLabel}</Text>
      </View>

      <View style={[styles.callBtn, { backgroundColor: P.danger + (isDarkMode ? '28' : '12') }]}>
        <Phone size={16} color={P.danger} strokeWidth={2.5} />
      </View>
    </TouchableOpacity>
  );
}

function CountrySection({
  country,
  isDarkMode,
  cardBg,
  borderColor,
  txtPrim,
  txtSec,
  expanded,
  onToggle,
}: {
  country: CrisisCountry;
  isDarkMode: boolean;
  cardBg: string;
  borderColor: string;
  txtPrim: string;
  txtSec: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.countryBlock}>
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.9}
        style={[styles.countryHead, { backgroundColor: cardBg, borderColor }]}
      >
        <Text style={styles.countryFlag}>{country.flag}</Text>
        <View style={styles.countryHeadText}>
          <Text style={[styles.countryName, { color: txtPrim }]}>{country.name}</Text>
          <Text style={[styles.countrySummary, { color: txtSec }]} numberOfLines={2}>
            {country.summary}
          </Text>
        </View>
        <View style={[styles.countryCount, { backgroundColor: P.danger + (isDarkMode ? '22' : '10') }]}>
          <Text style={styles.countryCountText}>{country.contacts.length}</Text>
        </View>
        <Text style={[styles.chevron, { color: txtSec }]}>{expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {expanded
        ? country.contacts.map((c) => (
            <ContactRow
              key={c.id}
              contact={c}
              isDarkMode={isDarkMode}
              cardBg={cardBg}
              borderColor={borderColor}
              txtPrim={txtPrim}
              txtSec={txtSec}
            />
          ))
        : null}
    </View>
  );
}

export default function CrisisSupportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ GH: true, NG: true });

  const bg = isDarkMode ? '#111B15' : P.cream;
  const cardBg = isDarkMode ? '#1A2B23' : P.white;
  const borderColor = isDarkMode ? 'rgba(179,58,58,0.2)' : 'rgba(179,58,58,0.12)';
  const txtPrim = isDarkMode ? '#EEF2EF' : P.charcoal;
  const txtSec = isDarkMode ? '#7A9A8E' : P.mid;

  const toggle = (code: string) => {
    setExpanded((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar style="light" />

      <LinearGradient
        colors={[P.dangerDark, P.danger, '#6B2020']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.heroBlob} />

        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.85}>
          <ChevronLeft size={24} color={P.white} strokeWidth={2.5} />
        </TouchableOpacity>

        <View style={styles.heroIconWrap}>
          <Heart size={28} color={P.white} strokeWidth={2} fill="rgba(255,255,255,0.2)" />
        </View>

        <Text style={styles.heroTitle}>Need immediate help?</Text>
        <Text style={styles.heroSub}>
          You are not alone. Tap a number below to call trained support in Ghana or Nigeria.
        </Text>

        <View style={styles.heroPills}>
          <View style={styles.heroPill}>
            <Shield size={12} color="#FFD4D4" strokeWidth={2.5} />
            <Text style={styles.heroPillText}>Confidential</Text>
          </View>
          <View style={styles.heroPill}>
            <Clock size={12} color="#FFD4D4" strokeWidth={2.5} />
            <Text style={styles.heroPillText}>24/7 lines marked</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={[styles.heroCurve, { backgroundColor: bg }]} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.warningBox, { backgroundColor: isDarkMode ? P.danger + '18' : '#FFF5F5', borderColor }]}>
          <AlertTriangle size={18} color={P.danger} strokeWidth={2} />
          <Text style={[styles.warningText, { color: txtSec }]}>
            If you or someone else is in immediate physical danger, call{' '}
            <Text style={{ fontWeight: '800', color: P.danger }}>112</Text> first (Ghana & Nigeria national
            emergency).
          </Text>
        </View>

        {CRISIS_COUNTRIES.map((country) => (
          <CountrySection
            key={country.code}
            country={country}
            isDarkMode={isDarkMode}
            cardBg={cardBg}
            borderColor={borderColor}
            txtPrim={txtPrim}
            txtSec={txtSec}
            expanded={expanded[country.code] !== false}
            onToggle={() => toggle(country.code)}
          />
        ))}

        <View style={[styles.disclaimer, { borderColor }]}>
          <ExternalLink size={14} color={txtSec} strokeWidth={2} />
          <Text style={[styles.disclaimerText, { color: txtSec }]}>
            Helpline numbers are provided for guidance. Availability may vary by network and region.
            InnerEase does not operate these services.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  hero: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  heroBlob: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: P.white,
    letterSpacing: -0.4,
    fontFamily: 'serif',
    marginBottom: 10,
  },
  heroSub: {
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 16,
    maxWidth: 340,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  heroPillText: {
    color: '#FFD4D4',
    fontSize: 11,
    fontWeight: '700',
  },
  heroCurve: {
    height: 18,
    marginTop: -18,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  scroll: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },

  countryBlock: {
    marginBottom: 16,
    gap: 10,
  },
  countryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  countryFlag: { fontSize: 28 },
  countryHeadText: { flex: 1, minWidth: 0 },
  countryName: {
    fontSize: 17,
    fontWeight: '800',
    fontFamily: 'serif',
    marginBottom: 2,
  },
  countrySummary: {
    fontSize: 12,
    lineHeight: 17,
  },
  countryCount: {
    minWidth: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countryCountText: {
    color: P.danger,
    fontSize: 13,
    fontWeight: '800',
  },
  chevron: {
    fontSize: 10,
    marginLeft: 4,
  },

  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  contactIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactBody: { flex: 1, minWidth: 0 },
  contactTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 3,
  },
  contactName: {
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  freePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  freePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#2A7A50',
    letterSpacing: 0.3,
  },
  contactDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 6,
  },
  contactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  contactPhone: {
    fontSize: 16,
    fontWeight: '800',
    color: P.danger,
    letterSpacing: 0.3,
  },
  contactDot: { fontSize: 12 },
  contactAvail: { fontSize: 11, fontWeight: '600' },
  contactCat: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 6,
    opacity: 0.8,
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 8,
    opacity: 0.9,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
  },
});
