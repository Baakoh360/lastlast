import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Send, ChevronLeft, Shield, MessageCircle } from 'lucide-react-native';
import { useTheme } from '@/store/theme-store';
import { useChatStore } from '@/store/chat-store';
import { therapists } from '@/mocks/therapists';
import { generateChatReply, type ChatTurn } from '@/lib/ai-chat';
import type { MessageType } from '@/store/chat-store';

const P = {
  forest: '#1A4A34',
  forestMid: '#2D6B52',
  forestLite: '#3E8B6A',
  terra: '#B85C38',
  cream: '#F5F2EB',
  sand: '#EDE8DF',
  white: '#FFFFFF',
  chatBgLight: '#F0EDE6',
  chatBgDark: '#111B15',
};

const HERO_GRADIENTS: [string, string, string][] = [
  [P.forest, P.forestMid, '#0E2A1C'],
  ['#2D4A5A', '#3D6B7A', '#152028'],
  ['#3D4A34', '#5A6B4A', '#1A2218'],
];

const GOLD = '#E8BA6A';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function ChatHeader({
  insets,
  therapist,
  initials,
  heroColors,
  curveColor,
  onBack,
}: {
  insets: { top: number };
  therapist: { name: string; specialization: string; rating: number } | undefined;
  initials: string;
  heroColors: [string, string, string];
  curveColor: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.headerWrap}>
      <LinearGradient
        colors={heroColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerGradient, { paddingTop: insets.top + 6 }]}
      >
        <View style={styles.headerBlob1} />
        <View style={styles.headerBlob2} />

        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={onBack} style={styles.headerBack} activeOpacity={0.85}>
            <ChevronLeft size={24} color={P.white} strokeWidth={2.5} />
          </TouchableOpacity>
          <View style={styles.headerSecurePill}>
            <Shield size={12} color={GOLD} strokeWidth={2.5} />
            <Text style={styles.headerSecureText}>Private session</Text>
          </View>
        </View>

        <View style={styles.headerMain}>
          <View style={styles.headerAvatarOuter}>
            <LinearGradient
              colors={[GOLD, P.terra, P.forestLite]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerAvatarRing}
            >
              <View style={[styles.headerAvatar, { backgroundColor: heroColors[0] }]}>
                <Text style={styles.headerAvatarText}>{initials}</Text>
              </View>
            </LinearGradient>
            <View style={[styles.headerOnlineRing, { backgroundColor: heroColors[0] }]}>
              <View style={styles.headerOnlineDot} />
            </View>
          </View>

          <View style={styles.headerTextBlock}>
            <Text style={styles.headerName} numberOfLines={1}>
              {therapist?.name ?? 'Support chat'}
            </Text>
            <Text style={styles.headerSpec} numberOfLines={1}>
              {therapist?.specialization ?? 'Mental wellness'}
            </Text>
            <View style={styles.headerMetaRow}>
              <View style={styles.headerRatingPill}>
                <Text style={styles.headerRatingText}>★ {therapist?.rating ?? '4.9'}</Text>
              </View>
              <Text style={styles.headerMetaDot}>·</Text>
              <Text style={styles.headerMetaLabel}>Typically replies instantly</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View style={[styles.headerCurve, { backgroundColor: curveColor }]} />
    </View>
  );
}

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function TypingIndicator({ colors }: { colors: ReturnType<typeof useTheme>['colors'] }) {
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animate = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 350, useNativeDriver: true }),
        ])
      );

    const a1 = animate(dot1, 0);
    const a2 = animate(dot2, 150);
    const a3 = animate(dot3, 300);
    a1.start();
    a2.start();
    a3.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.typingRow}>
      <View style={[styles.therapistAvatarSmall, { backgroundColor: colors.primary + '22' }]}>
        <MessageCircle size={14} color={colors.primary} strokeWidth={2} />
      </View>
      <View
        style={[
          styles.typingBubble,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.dotsRow}>
          {[dot1, dot2, dot3].map((dot, i) => (
            <Animated.View
              key={i}
              style={[styles.dot, { backgroundColor: colors.primary, opacity: dot }]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

function MessageBubble({
  item,
  therapistInitials,
  colors,
  isDarkMode,
  showAvatar,
}: {
  item: MessageType;
  therapistInitials: string;
  colors: ReturnType<typeof useTheme>['colors'];
  isDarkMode: boolean;
  showAvatar: boolean;
}) {
  const isUser = item.sender === 'user';

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userCol}>
          <LinearGradient
            colors={[P.forest, P.forestLite]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.userBubble}
          >
            <Text style={styles.userText}>{item.text}</Text>
          </LinearGradient>
          <Text style={[styles.timeUser, { color: colors.text.muted }]}>
            {formatMessageTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.therapistRow}>
      {showAvatar ? (
        <View style={[styles.therapistAvatarSmall, { backgroundColor: colors.primary + '18' }]}>
          <Text style={[styles.therapistAvatarText, { color: colors.primary }]}>
            {therapistInitials}
          </Text>
        </View>
      ) : (
        <View style={styles.avatarSpacer} />
      )}
      <View style={styles.therapistCol}>
        <View
          style={[
            styles.therapistBubble,
            {
              backgroundColor: isDarkMode ? '#1E2D22' : P.white,
              borderColor: isDarkMode ? 'rgba(62,139,106,0.2)' : 'rgba(26,74,52,0.08)',
              ...Platform.select({
                ios: {
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isDarkMode ? 0.15 : 0.06,
                  shadowRadius: 6,
                },
                android: { elevation: 2 },
              }),
            },
          ]}
        >
          <Text style={[styles.therapistText, { color: colors.text.primary }]}>{item.text}</Text>
        </View>
        <Text style={[styles.timeTherapist, { color: colors.text.muted }]}>
          {formatMessageTime(item.timestamp)}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const therapistId = id ?? '';
  const { colors, isDarkMode } = useTheme();
  const therapist = therapists.find((t) => t.id === therapistId);

  const initializeChat = useChatStore((s) => s.initializeChat);
  const getMessages = useChatStore((s) => s.getMessages);
  const addMessage = useChatStore((s) => s.addMessage);

  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  const therapistIndex = useMemo(
    () => therapists.findIndex((t) => t.id === therapistId),
    [therapistId]
  );
  const heroColors = HERO_GRADIENTS[Math.max(0, therapistIndex) % HERO_GRADIENTS.length];
  const initials = therapist ? getInitials(therapist.name) : '??';

  const chatBg = isDarkMode ? P.chatBgDark : P.chatBgLight;
  const inputBarBg = isDarkMode ? '#182317' : P.white;

  useEffect(() => {
    if (therapist) {
      initializeChat(therapistId, therapist.name);
    }
  }, [therapistId, therapist, initializeChat]);

  const messages = getMessages(therapistId);

  const buildHistory = useCallback(
    (currentMessages: MessageType[], excludeLastUser?: boolean): ChatTurn[] => {
      const list = excludeLastUser ? currentMessages.slice(0, -1) : currentMessages;
      return list.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));
    },
    []
  );

  const send = async () => {
    const trimmed = text.trim();
    if (!trimmed || isTyping || !therapist) return;

    setError(null);
    setText('');

    const userMsg: MessageType = {
      id: `msg_${Date.now()}`,
      text: trimmed,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };
    const history = buildHistory(getMessages(therapistId));
    addMessage(therapistId, userMsg);
    setIsTyping(true);

    try {
      const { text: replyText } = await generateChatReply({
        userMessage: trimmed,
        therapistName: therapist.name,
        therapistSpecialization: therapist.specialization,
        history,
      });

      addMessage(therapistId, {
        id: `msg_${Date.now()}_r`,
        text: replyText,
        sender: 'therapist',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not get a response';
      setError(message);
    } finally {
      setIsTyping(false);
    }
  };

  const canSend = text.trim().length > 0 && !isTyping;

  return (
    <View style={[styles.root, { backgroundColor: chatBg }]}>
      <StatusBar style="light" />

      <ChatHeader
        insets={insets}
        therapist={therapist}
        initials={initials}
        heroColors={heroColors}
        curveColor={chatBg}
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          style={styles.flex}
          contentContainerStyle={[
            styles.list,
            messages.length === 0 && styles.listEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.empty}>
              <LinearGradient
                colors={[P.forest + '18', P.forest + '06']}
                style={[
                  styles.emptyIcon,
                  { borderColor: isDarkMode ? P.forest + '40' : P.forest + '20' },
                ]}
              >
                <MessageCircle size={32} color={colors.primary} strokeWidth={1.8} />
              </LinearGradient>
              <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
                Confidential conversation
              </Text>
              <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
                Share what&apos;s on your mind. Replies are supportive and private to this device.
              </Text>
            </View>
          }
          ListFooterComponent={
            isTyping ? <TypingIndicator colors={colors} /> : <View style={{ height: 8 }} />
          }
          renderItem={({ item, index }) => {
            const prev = index > 0 ? messages[index - 1] : null;
            const showAvatar =
              item.sender === 'therapist' &&
              (!prev || prev.sender !== 'therapist');
            return (
              <MessageBubble
                item={item}
                therapistInitials={initials}
                colors={colors}
                isDarkMode={isDarkMode}
                showAvatar={showAvatar}
              />
            );
          }}
        />

        {error ? (
          <View style={[styles.errorBanner, { backgroundColor: colors.status.error + '15' }]}>
            <Text style={[styles.errorText, { color: colors.status.error }]}>{error}</Text>
          </View>
        ) : null}

        {/* Input bar */}
        <View
          style={[
            styles.inputWrap,
            {
              paddingBottom: Math.max(insets.bottom, 12),
              backgroundColor: inputBarBg,
              borderTopColor: isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(26,74,52,0.08)',
            },
          ]}
        >
          <View
            style={[
              styles.inputBox,
              {
                backgroundColor: isDarkMode ? '#1A2B23' : P.sand,
                borderColor: isDarkMode ? 'rgba(62,139,106,0.2)' : 'rgba(26,74,52,0.1)',
              },
            ]}
          >
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Write a message…"
              placeholderTextColor={colors.text.muted}
              style={[styles.input, { color: colors.text.primary }]}
              multiline
              maxLength={500}
              editable={!isTyping}
            />
            <TouchableOpacity
              onPress={send}
              disabled={!canSend}
              activeOpacity={0.88}
              style={styles.sendWrap}
            >
              {canSend ? (
                <LinearGradient
                  colors={[P.forest, P.forestLite]}
                  style={styles.sendBtn}
                >
                  <Send size={18} color={P.white} strokeWidth={2.5} />
                </LinearGradient>
              ) : (
                <View style={[styles.sendBtnDisabled, { backgroundColor: colors.border }]}>
                  <Send size={18} color={colors.text.muted} strokeWidth={2.5} />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },

  headerWrap: {
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
  headerGradient: {
    paddingHorizontal: 16,
    paddingBottom: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  headerBlob1: {
    position: 'absolute',
    top: -30,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  headerBlob2: {
    position: 'absolute',
    bottom: 0,
    left: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(232,186,106,0.1)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSecurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(232,186,106,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  headerSecureText: {
    color: GOLD,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  headerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerAvatarOuter: {
    position: 'relative',
  },
  headerAvatarRing: {
    width: 64,
    height: 64,
    borderRadius: 22,
    padding: 2.5,
  },
  headerAvatar: {
    width: 59,
    height: 59,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  headerAvatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: P.white,
    letterSpacing: 0.5,
  },
  headerOnlineRing: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: P.white,
  },
  headerOnlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6EE7A0',
  },
  headerTextBlock: {
    flex: 1,
    paddingRight: 4,
  },
  headerName: {
    fontSize: 20,
    fontWeight: '800',
    color: P.white,
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  headerSpec: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.82)',
    marginBottom: 8,
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  headerRatingPill: {
    backgroundColor: 'rgba(232,186,106,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(232,186,106,0.4)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  headerRatingText: {
    color: GOLD,
    fontSize: 11,
    fontWeight: '700',
  },
  headerMetaDot: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
  },
  headerMetaLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 11,
    fontWeight: '500',
    flexShrink: 1,
  },
  headerCurve: {
    height: 14,
    marginTop: -14,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  list: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 8,
  },
  listEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  empty: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },

  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 14,
  },
  userCol: {
    maxWidth: '82%',
    alignItems: 'flex-end',
  },
  userBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderBottomRightRadius: 6,
  },
  userText: {
    color: P.white,
    fontSize: 15,
    lineHeight: 22,
  },
  timeUser: {
    fontSize: 10,
    marginTop: 4,
    marginRight: 4,
    fontWeight: '500',
  },

  therapistRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 14,
    gap: 8,
  },
  therapistAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  therapistAvatarText: {
    fontSize: 11,
    fontWeight: '800',
  },
  avatarSpacer: {
    width: 32,
  },
  therapistCol: {
    maxWidth: '78%',
  },
  therapistBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
  },
  therapistText: {
    fontSize: 15,
    lineHeight: 22,
  },
  timeTherapist: {
    fontSize: 10,
    marginTop: 4,
    marginLeft: 4,
    fontWeight: '500',
  },

  typingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 14,
  },
  typingBubble: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  errorBanner: {
    marginHorizontal: 14,
    marginBottom: 8,
    padding: 10,
    borderRadius: 10,
  },
  errorText: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },

  inputWrap: {
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    maxHeight: 100,
    paddingVertical: Platform.OS === 'ios' ? 8 : 6,
  },
  sendWrap: {
    marginLeft: 6,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
