// Today – the core workflow: see what is due, record Taken / Skipped,
// and (optionally) note how the dose made you feel.
import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useApp, useData } from '@/state/AppState';
import { loadDoses, markDose, type DoseItem } from '@/services/doses';
import { shortName } from '@/services/notifications';
import * as repo from '@/data/repo';
import { refillStatus } from '@/core/refill';
import { dateKey, formatDateLong, formatTime12 } from '@/core/time';
import { choose } from '@/components/dialogs';
import { Button, Card, Empty, Eyebrow, H1, MedDot, Notice, P, ProgressRing, Row, Screen, StatusBadge, Loading, Text } from '@/components/ui';
import { CheckIcon, PlusIcon } from '@/components/icons';
import { ProfileStrip } from '@/components/ProfileStrip';
import { colors, family, radius, space } from '@/theme';
import type { LoggedStatus } from '@/core/types';

export default function Today() {
  const { db, settings, activeProfile, changed } = useApp();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000); // statuses move from upcoming → due → missed
    return () => clearInterval(t);
  }, []);
  const today = dateKey(now);
  const { data, loading } = useData(async (d) => {
    const items = await loadDoses(d, activeProfile.id, today, today, settings.graceMinutes, now);
    const meds = await repo.listMedications(d, activeProfile.id, false);
    const schedules = await repo.listSchedules(d, meds.map((m) => m.id));
    const lowSupply = meds.map((m) => ({ med: m, rs: refillStatus(m, schedules.filter((s) => s.medicationId === m.id), today) })).filter((x) => x.rs.needsRefill);
    return { items, lowSupply, medCount: meds.length };
  }, [today, now]);

  const record = async (item: DoseItem, status: LoggedStatus) => {
    if (status === 'taken' && Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const log = await markDose(db, item, status);
    changed();
    if (status === 'taken' && settings.promptForNoteAfterDose) router.push({ pathname: '/note', params: { medId: item.med.id, logId: log.id } });
  };

  const correct = (item: DoseItem) =>
    choose(shortName(item.med.name), `Change the record for ${formatTime12(item.dose.time)}?`, [
      { text: 'Taken', onPress: () => record(item, 'taken') },
      { text: 'Skipped', onPress: () => record(item, 'skipped') },
      { text: 'Missed', onPress: () => record(item, 'missed') },
    ]);

  if (loading && !data) return <Loading />;
  const items = data?.items ?? [];
  const taken = items.filter((i) => i.status === 'taken').length;
  const due = items.filter((i) => i.status === 'due');
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const self = settings.role === 'personal' && activeProfile.relation === 'Self';
  // Doses that share a time become one stop on the timeline.
  const groups: { time: string; items: DoseItem[] }[] = [];
  for (const it of items) {
    const g = groups[groups.length - 1];
    if (g && g.time === it.dose.time) g.items.push(it);
    else groups.push({ time: it.dose.time, items: [it] });
  }

  return (
    <Screen tab>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Eyebrow>{formatDateLong(today)}</Eyebrow>
          <H1>{self ? greeting : `${activeProfile.name}’s day`}</H1>
          {items.length ? (
            <P muted small>
              {taken} of {items.length} doses taken{due.length ? ` · ${due.length} due now` : ''}
            </P>
          ) : null}
        </View>
        {items.length ? (
          <View accessible accessibilityLabel={`${taken} of ${items.length} doses taken today`}>
            <ProgressRing value={taken / items.length} size={68}>
              <Text style={{ fontFamily: family.display, fontSize: 18 }}>
                {taken}
                <Text style={{ fontSize: 13, color: colors.textMuted }}>/{items.length}</Text>
              </Text>
            </ProgressRing>
          </View>
        ) : null}
      </Row>
      <ProfileStrip />

      {data?.lowSupply.map(({ med, rs }) => (
        <Notice key={med.id} tone="warning">
          <Text style={{ fontWeight: '700', color: colors.warning, fontSize: 16 }}>Refill soon: {shortName(med.name)}</Text>
          <Text style={{ fontSize: 15 }}>{rs.daysRemaining === null ? 'Supply is empty.' : `About ${rs.daysRemaining} day${rs.daysRemaining === 1 ? '' : 's'} left (${med.supplyRemaining} on hand).`}</Text>
        </Notice>
      ))}

      {items.length === 0 ? (
        data?.medCount ? (
          <Empty title="Nothing scheduled today" body="Medications without a schedule can still be logged from the Meds tab." />
        ) : (
          <Empty title="No medications yet" body="Add your first medication to start getting reminders." action={<Button title="Add medication" icon={PlusIcon} onPress={() => router.push('/med/add')} />} />
        )
      ) : (
        <View>
          {groups.map((g, gi) => {
            const allDone = g.items.every((i) => i.status === 'taken' || i.status === 'skipped');
            const [hm, ampm] = formatTime12(g.time).split(' ');
            return (
              <View key={g.time} style={{ flexDirection: 'row', gap: space.sm }}>
                <View style={{ width: 52, alignItems: 'flex-end', paddingTop: space.md }}>
                  <Text style={{ fontFamily: family.display, fontSize: 20, color: allDone ? colors.textMuted : colors.text }}>{hm}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textMuted }}>{ampm}</Text>
                </View>
                <View style={{ alignItems: 'center', width: 14 }}>
                  <View style={{ width: 2, height: space.md + 6, backgroundColor: gi === 0 ? 'transparent' : colors.border }} />
                  <View style={[styles.node, allDone && { backgroundColor: colors.taken, borderColor: colors.taken }]}>
                    {allDone ? <CheckIcon size={9} color="#fff" weight="bold" /> : null}
                  </View>
                  <View style={{ width: 2, flex: 1, backgroundColor: gi === groups.length - 1 ? 'transparent' : colors.border }} />
                </View>
                <View style={{ flex: 1, gap: space.sm, paddingBottom: space.lg }}>
                  {g.items.map((item) => (
                    <DoseCard key={item.dose.id} item={item} onRecord={record} onCorrect={correct} />
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      )}

      <P muted small style={{ textAlign: 'center' }}>
        PillPal helps you organize medications. It does not give medical advice.
      </P>
    </Screen>
  );
}

function DoseCard({ item, onRecord, onCorrect }: { item: DoseItem; onRecord: (i: DoseItem, s: LoggedStatus) => void; onCorrect: (i: DoseItem) => void }) {
  const { med, status } = item;
  const open = status === 'due' || status === 'upcoming' || (status === 'missed' && item.log?.source === 'auto') || (status === 'missed' && !item.log);
  const name = shortName(med.name);
  return (
    <Card style={[{ padding: space.md }, status === 'due' && styles.dueCard]}>
      <Row style={{ alignItems: 'flex-start' }}>
        <MedDot med={med} style={{ marginTop: 6 }} />
        <Text style={{ fontSize: 17, fontWeight: '700', flex: 1, lineHeight: 23 }} onPress={() => router.push({ pathname: '/med/[id]', params: { id: med.id } })} accessibilityRole="link">
          {name}
        </Text>
      </Row>
      {status !== 'upcoming' ? <StatusBadge status={status} /> : null}
      {med.instructions ? <P muted small>{med.instructions}</P> : null}
      {open ? (
        <Row style={{ marginTop: space.xs }}>
          <Button title="Taken" icon={CheckIcon} kind="success" onPress={() => onRecord(item, 'taken')} style={{ flex: 1 }} accessibilityLabel={`Mark ${name} as taken`} />
          <Button title="Skip" kind="secondary" onPress={() => onRecord(item, 'skipped')} style={{ flex: 1 }} accessibilityLabel={`Skip ${name}`} />
        </Row>
      ) : (
        <Row style={{ justifyContent: 'space-between' }}>
          <P muted small style={{ flex: 1 }}>
            {item.log ? `Recorded ${new Date(item.log.recordedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}${item.log.source === 'notification' ? ' from reminder' : item.log.source === 'auto' ? ' automatically' : ''}` : ''}
          </P>
          <Row style={{ gap: 0 }}>
            {status === 'taken' ? <Button small kind="ghost" title="How I feel" onPress={() => router.push({ pathname: '/note', params: { medId: med.id, logId: item.log!.id } })} /> : null}
            <Button small kind="ghost" title="Change" onPress={() => onCorrect(item)} accessibilityLabel={`Change the record for ${name} at ${formatTime12(item.dose.time)}`} />
          </Row>
        </Row>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  node: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.textMuted, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  dueCard: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft, borderRadius: radius.lg },
});
