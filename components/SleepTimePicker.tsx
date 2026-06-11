import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Moon, Sun, Clock } from 'lucide-react-native';
import { formatTime12, hhmmFromDate, hhmmToDate, isValidTime } from '@/lib/sleep-utils';

interface SleepTimePickerProps {
  label: string;
  value: string | null;
  onChange: (hhmm: string) => void;
  accentColor: string;
  isDarkMode: boolean;
  chipBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  placeholder?: string;
  variant?: 'default' | 'cute';
  icon?: 'moon' | 'sun';
}

export function SleepTimePicker({
  label,
  value,
  onChange,
  accentColor,
  isDarkMode,
  chipBg,
  borderColor,
  textPrimary,
  textSecondary,
  placeholder = 'Tap to choose time',
  variant = 'default',
  icon,
}: SleepTimePickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [iosDraft, setIosDraft] = useState(() => hhmmToDate(value));
  const cute = variant === 'cute';

  const display = value && isValidTime(value) ? formatTime12(value) : null;

  const openPicker = () => {
    setIosDraft(hhmmToDate(value));
    setShowPicker(true);
  };

  const applyTime = (date: Date) => {
    onChange(hhmmFromDate(date));
  };

  const onPickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (event.type === 'set' && selected) {
        applyTime(selected);
      }
      return;
    }
    if (selected) setIosDraft(selected);
  };

  const confirmIos = () => {
    applyTime(iosDraft);
    setShowPicker(false);
  };

  const IconEl =
    icon === 'moon' ? (
      <Moon size={cute ? 16 : 18} color={display ? accentColor : textSecondary} strokeWidth={2} />
    ) : icon === 'sun' ? (
      <Sun size={cute ? 16 : 18} color={display ? accentColor : textSecondary} strokeWidth={2} />
    ) : (
      <Clock size={cute ? 16 : 18} color={display ? accentColor : textSecondary} strokeWidth={2} />
    );

  if (cute) {
    return (
      <View style={styles.cuteWrap}>
        <TouchableOpacity
          onPress={openPicker}
          activeOpacity={0.88}
          style={[
            styles.cuteBtn,
            {
              backgroundColor: display
                ? isDarkMode
                  ? accentColor + '28'
                  : accentColor + '12'
                : chipBg || (isDarkMode ? 'rgba(255,255,255,0.06)' : '#EDE5D5'),
              borderColor: display ? accentColor + '55' : borderColor || (isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(30,77,58,0.12)'),
            },
          ]}
        >
          <View style={[styles.cuteIconBubble, { backgroundColor: display ? accentColor + '22' : 'transparent' }]}>
            {IconEl}
          </View>
          <View style={styles.cuteTextCol}>
            <Text style={[styles.cuteLabel, { color: textSecondary }]}>{label}</Text>
            <Text
              style={[
                styles.cuteTime,
                { color: display ? textPrimary : textSecondary, fontWeight: display ? '800' : '600' },
              ]}
            >
              {display ?? placeholder}
            </Text>
          </View>
          <Text style={styles.cuteTap}>Tap</Text>
        </TouchableOpacity>

        {Platform.OS === 'ios' ? (
          <Modal visible={showPicker} transparent animationType="slide">
            <Pressable style={styles.modalBackdrop} onPress={() => setShowPicker(false)}>
              <Pressable style={[styles.modalSheet, { backgroundColor: isDarkMode ? '#1A2B23' : '#FAF7F0' }]}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={() => setShowPicker(false)}>
                    <Text style={[styles.modalAction, { color: textSecondary }]}>Cancel</Text>
                  </TouchableOpacity>
                  <Text style={[styles.modalTitle, { color: textPrimary }]}>{label}</Text>
                  <TouchableOpacity onPress={confirmIos}>
                    <Text style={[styles.modalAction, { color: accentColor, fontWeight: '800' }]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={iosDraft}
                  mode="time"
                  display="spinner"
                  onChange={onPickerChange}
                  themeVariant={isDarkMode ? 'dark' : 'light'}
                />
              </Pressable>
            </Pressable>
          </Modal>
        ) : null}

        {Platform.OS === 'android' && showPicker ? (
          <DateTimePicker
            value={hhmmToDate(value)}
            mode="time"
            is24Hour={false}
            onChange={onPickerChange}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: textSecondary }]}>{label}</Text>
      <TouchableOpacity
        onPress={openPicker}
        activeOpacity={0.85}
        style={[
          styles.btn,
          {
            backgroundColor: display ? accentColor + (isDarkMode ? '44' : '18') : chipBg,
            borderColor: display ? accentColor : borderColor,
          },
        ]}
      >
        {IconEl}
        <Text
          style={[
            styles.btnText,
            { color: display ? textPrimary : textSecondary, fontWeight: display ? '800' : '600' },
          ]}
        >
          {display ?? placeholder}
        </Text>
      </TouchableOpacity>

      {Platform.OS === 'ios' ? (
        <Modal visible={showPicker} transparent animationType="slide">
          <Pressable style={styles.modalBackdrop} onPress={() => setShowPicker(false)}>
            <Pressable style={[styles.modalSheet, { backgroundColor: isDarkMode ? '#1A2B23' : '#FAF7F0' }]}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowPicker(false)}>
                  <Text style={[styles.modalAction, { color: textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
                <Text style={[styles.modalTitle, { color: textPrimary }]}>{label}</Text>
                <TouchableOpacity onPress={confirmIos}>
                  <Text style={[styles.modalAction, { color: accentColor, fontWeight: '800' }]}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={iosDraft}
                mode="time"
                display="spinner"
                onChange={onPickerChange}
                themeVariant={isDarkMode ? 'dark' : 'light'}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      {Platform.OS === 'android' && showPicker ? (
        <DateTimePicker
          value={hhmmToDate(value)}
          mode="time"
          is24Hour={false}
          onChange={onPickerChange}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 4 },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  btnText: { fontSize: 16 },
  cuteWrap: { flex: 1 },
  cuteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 8,
  },
  cuteIconBubble: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuteTextCol: { flex: 1, minWidth: 0 },
  cuteLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  cuteTime: { fontSize: 15 },
  cuteTap: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3E8A6A',
    letterSpacing: 0.3,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: { fontSize: 16, fontWeight: '800' },
  modalAction: { fontSize: 16, fontWeight: '600' },
});
