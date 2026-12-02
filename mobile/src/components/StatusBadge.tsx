import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface Props {
  isHealthy: boolean;
  isReliable?: boolean;
}

export const StatusBadge: React.FC<Props> = ({ isHealthy, isReliable = true }) => {
  if (!isReliable) {
    return (
      <View style={[styles.badge, styles.warningBadge]}>
        <Text style={[styles.text, styles.warningText]}>INCONCLUSIVE</Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, isHealthy ? styles.healthyBadge : styles.diseasedBadge]}>
      <Text style={[styles.text, isHealthy ? styles.healthyText : styles.diseasedText]}>
        {isHealthy ? 'HEALTHY' : 'DISEASED'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  healthyBadge: {
    backgroundColor: COLORS.healthyBg,
    borderColor: COLORS.healthyBorder,
  },
  diseasedBadge: {
    backgroundColor: COLORS.diseasedBg,
    borderColor: COLORS.diseasedBorder,
  },
  warningBadge: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  healthyText: {
    color: COLORS.healthyText,
  },
  diseasedText: {
    color: COLORS.diseasedText,
  },
  warningText: {
    color: COLORS.warningText,
  },
});
