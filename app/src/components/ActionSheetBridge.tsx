// Hands the action sheet (@expo/react-native-action-sheet, MIT) to dialogs.ts so
// plain functions like choose() can open it: the native action sheet on iOS,
// a bottom sheet on Android and web.
import { useEffect } from 'react';
import { useActionSheet } from '@expo/react-native-action-sheet';
import { registerActionSheet } from './dialogs';

export function ActionSheetBridge() {
  const { showActionSheetWithOptions } = useActionSheet();
  useEffect(() => registerActionSheet(showActionSheetWithOptions), [showActionSheetWithOptions]);
  return null;
}
