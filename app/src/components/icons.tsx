// Phosphor icons (MIT, phosphoricons.com). Imported one file at a time because
// Metro does not tree-shake, so the bundle only carries the icons used here.
import React from 'react';
import type { IconProps } from 'phosphor-react-native';
import { SunHorizonIcon } from 'phosphor-react-native/src/icons/SunHorizon';
import { PillIcon } from 'phosphor-react-native/src/icons/Pill';
import { NotebookIcon } from 'phosphor-react-native/src/icons/Notebook';
import { ChartBarIcon } from 'phosphor-react-native/src/icons/ChartBar';
import { GearSixIcon } from 'phosphor-react-native/src/icons/GearSix';
import { CheckIcon } from 'phosphor-react-native/src/icons/Check';
import { CheckCircleIcon } from 'phosphor-react-native/src/icons/CheckCircle';
import { ArrowBendUpRightIcon } from 'phosphor-react-native/src/icons/ArrowBendUpRight';
import { WarningCircleIcon } from 'phosphor-react-native/src/icons/WarningCircle';
import { ClockIcon } from 'phosphor-react-native/src/icons/Clock';
import { BellRingingIcon } from 'phosphor-react-native/src/icons/BellRinging';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { LockKeyIcon } from 'phosphor-react-native/src/icons/LockKey';
import { ShieldCheckIcon } from 'phosphor-react-native/src/icons/ShieldCheck';
import { PencilSimpleIcon } from 'phosphor-react-native/src/icons/PencilSimple';
import { InfoIcon } from 'phosphor-react-native/src/icons/Info';
import { XIcon } from 'phosphor-react-native/src/icons/X';
import { WarningIcon } from 'phosphor-react-native/src/icons/Warning';
import { SmileyXEyesIcon } from 'phosphor-react-native/src/icons/SmileyXEyes';
import { SmileySadIcon } from 'phosphor-react-native/src/icons/SmileySad';
import { SmileyMehIcon } from 'phosphor-react-native/src/icons/SmileyMeh';
import { SmileyIcon } from 'phosphor-react-native/src/icons/Smiley';
import { SmileyWinkIcon } from 'phosphor-react-native/src/icons/SmileyWink';

export {
  SunHorizonIcon, PillIcon, NotebookIcon, ChartBarIcon, GearSixIcon, CheckIcon, CheckCircleIcon, ArrowBendUpRightIcon,
  WarningCircleIcon, ClockIcon, BellRingingIcon, PlusIcon, LockKeyIcon, ShieldCheckIcon, PencilSimpleIcon, InfoIcon, WarningIcon, XIcon,
};

const MOODS = [SmileyMehIcon, SmileyXEyesIcon, SmileySadIcon, SmileyMehIcon, SmileyIcon, SmileyWinkIcon];
/** Mood 1 (very bad) … 5 (very good) as a face. Decorative: always pair it with the text label. */
export function MoodIcon({ mood, ...props }: IconProps & { mood: number }) {
  const I = MOODS[Math.round(mood)] ?? SmileyMehIcon;
  return <I {...props} />;
}
