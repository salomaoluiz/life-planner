import { StyleSheet } from "react-native";

// Spec 184: the padding of the body of the small dialog (the `templates` frame draws no body padding of its own).
const styles = StyleSheet.create({
  dialog: { gap: 16, paddingHorizontal: 28, paddingVertical: 22 },
  sheet: { gap: 14 },
});

export default styles;
