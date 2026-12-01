// "Add a reminder time" with each platform's own time picker
// (@react-native-community/datetimepicker, MIT): the Material clock dialog on
// Android, the compact picker on iOS, and the browser's time input on web.
import React, { createElement, useState } from 'react';
import { Platform, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Button, Row, Text } from './ui';
import { ClockIcon, PlusIcon } from './icons';
import { timeKey } from '../core/time';
import { colors, family, font, radius, space } from '../theme';

export function TimeField({ onAdd }: { onAdd: (time: string) => void }) {
  const [pending, setPending] = useState(() => {
    const d = new Date();
    d.setHours(20, 0, 0, 0);
    return d;
  });

  if (Platform.OS === 'android') {
    return (
      <Button
        title="Add a time"
        icon={ClockIcon}
        kind="secondary"
        onPress={() =>
          DateTimePickerAndroid.open({ value: pending, mode: 'time', onChange: (e, d) => { if (e.type === 'set' && d) { setPending(d); onAdd(timeKey(d)); } } })
        }
      />
    );
  }

  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Text style={{ fontSize: font.small, fontWeight: '700' }}>New time</Text>
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        {Platform.OS === 'web'
          ? createElement('input', {
              type: 'time',
              value: timeKey(pending),
              'aria-label': 'New reminder time',
              onChange: (e: { target: { value: string } }) => {
                const [h, m] = e.target.value.split(':').map(Number);
                if (Number.isFinite(h) && Number.isFinite(m)) setPending((p) => { const d = new Date(p); d.setHours(h, m, 0, 0); return d; });
              },
              style: { fontFamily: family.body, fontSize: font.body, color: colors.text, background: colors.card, border: `1.5px solid ${colors.border}`, borderRadius: radius.md, padding: `${space.sm}px ${space.md}px`, minHeight: 44, accentColor: colors.primary },
            })
          : <DateTimePicker mode="time" display="compact" value={pending} onChange={(_, d) => d && setPending(d)} accentColor={colors.primary} />}
      </View>
      <Button title="Add" icon={PlusIcon} kind="secondary" small onPress={() => onAdd(timeKey(pending))} accessibilityLabel="Add reminder time" />
    </Row>
  );
}
