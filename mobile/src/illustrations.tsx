/** The drawings of the prototype, made of plain views. Screen readers skip them. */
import { type ReactNode } from 'react';
import { Text, View, type ViewStyle } from 'react-native';
import { colors, fonts } from './ui';

const HAIR = '#43374D';
const SKIN = '#F6D9CB';
const MINT = '#E8F2EC';
const SUN = '#F7E8C4';

/** A box at a fixed place of the drawing. */
const Box = ({ x, y, w, h, r = 0, color }: {
  x: number; y: number; w: number; h: number; r?: ViewStyle['borderRadius']; color: string;
}) => (
  <View style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, backgroundColor: color }} />
);

/** The background fills the width of the page, and the drawing stays in its middle. */
const Canvas = ({ width, height, radius, children }: {
  width: number; height: number; radius: number; children: ReactNode;
}) => (
  <View aria-hidden importantForAccessibility="no-hide-descendants"
    style={{ height, borderRadius: radius, backgroundColor: colors.soft, overflow: 'hidden', alignItems: 'center' }}>
    <View style={{ width, height }}>{children}</View>
  </View>
);

export const HouseDrawing = () => (
  <Canvas width={342} height={224} radius={28}>
    <Box x={273} y={12} w={46} h={46} r={23} color={SUN} />
    <Box x={74} y={28} w={193} h={177} r={24} color={colors.surface} />
    <Box x={93} y={56} w={35} h={42} r={10} color={colors.soft} />
    <Box x={215} y={56} w={35} h={42} r={10} color={colors.soft} />
    <Box x={146} y={73} w={52} h={132} r={16} color={colors.primary} />
    <Box x={25} y={132} w={63} h={67} r={20} color={MINT} />
    <Box x={47} y={92} w={35} h={45} r={16} color={SKIN} />
    <Box x={43} y={81} w={43} h={21} r={10} color={HAIR} />
    <Box x={249} y={132} w={64} h={67} r={20} color={colors.primary} />
    <Box x={258} y={92} w={35} h={45} r={16} color={SKIN} />
    <Box x={254} y={80} w={43} h={23} r={10} color={HAIR} />
    <Box x={13} y={184} w={316} h={8} r={4} color="#3E2C6B" />
  </Canvas>
);

/** The same neutral figure for everybody: the app has no photos yet. */
export const PersonDrawing = () => (
  <Canvas width={318} height={120} radius={20}>
    <Box x={17} y={62} w={118} h={118} r={59} color={colors.primary} />
    <Box x={238} y={14} w={104} h={104} r={52} color={colors.surface} />
    <Box x={131} y={68} w={56} h={70} r={26} color={colors.primary} />
    <Box x={152} y={58} w={14} h={16} r={7} color={SKIN} />
    <Box x={143} y={26} w={33} h={39} r={15} color={SKIN} />
    <Box x={141} y={18} w={37} h={15} r={7} color={HAIR} />
    <Box x={151} y={43} w={2} h={2} r={1} color={HAIR} />
    <Box x={165} y={43} w={2} h={2} r={1} color={HAIR} />
    <Box x={155} y={53} w={9} h={2} r={1} color={HAIR} />
  </Canvas>
);

export function Initials({ name, inverted = false }: { name: string; inverted?: boolean }) {
  const letters = name.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join('');
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants"
      style={{
        width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center',
        backgroundColor: inverted ? colors.surface : colors.soft,
      }}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 19, color: colors.primary }}>{letters}</Text>
    </View>
  );
}
