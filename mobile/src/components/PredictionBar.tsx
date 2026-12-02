import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { PredictionItem } from '../types';

interface Props {
  prediction: PredictionItem;
  rank: number;
  isPrimary?: boolean;
}

export const PredictionBar: React.FC<Props> = ({ prediction, rank, isPrimary }) => {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const conf = Math.max(0, Math.min(100, Number(prediction.confidence) || 0));

  useEffect(() => {
    widthAnim.setValue(0);
    Animated.timing(widthAnim, {
      toValue: conf,
      duration: 700,
      useNativeDriver: false,
    }).start();
  }, [conf]);

  const barColor =
    conf >= 70
      ? COLORS.primaryLight
      : conf >= 45
      ? '#E09F3E'
      : '#DC2626';

  const widthInterpolated = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  if (isPrimary) {
    return (
      <View style={styles.primaryWrap}>
        <View style={styles.primaryHeader}>
          <Text style={styles.primaryLabel}>Diagnosis Confidence</Text>
          <Text style={[styles.primaryValue, { color: barColor }]}>
            {conf.toFixed(1)}%
          </Text>
        </View>
        <View style={styles.primaryTrack}>
          <Animated.View
            style={[
              styles.primaryFill,
              { width: widthInterpolated, backgroundColor: barColor },
            ]}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <View style={styles.rankCircle}>
        <Text style={styles.rankText}>{rank}</Text>
      </View>
      <View style={styles.rowTextWrap}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {prediction.plant_name} — {prediction.disease_name}
        </Text>
      </View>
      <View style={styles.miniTrack}>
        <Animated.View
          style={[
            styles.miniFill,
            { width: widthInterpolated, backgroundColor: COLORS.accent },
          ]}
        />
      </View>
      <Text style={styles.rowConf}>{conf.toFixed(1)}%</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  primaryWrap: {
    marginTop: SPACING.md,
  },
  primaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  primaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMedium,
  },
  primaryValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  primaryTrack: {
    height: 10,
    backgroundColor: '#E5EDE8',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  primaryFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  rankCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  miniTrack: {
    width: 68,
    height: 6,
    backgroundColor: '#E5EDE8',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  rowConf: {
    width: 46,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMedium,
  },
});
