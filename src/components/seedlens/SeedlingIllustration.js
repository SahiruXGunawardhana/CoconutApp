import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Rect,
  Path,
  Circle,
  Ellipse,
  Line,
  G,
  Defs,
  LinearGradient as SvgGrad,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

// Botanically appropriate schematic SVG illustrations of coconut seedlings (Cocos nucifera)
// growing from a coconut in a black nursery polybag, with optional printed scale card
// and simulated measurement overlays.
export default function SeedlingIllustration({
  view = 'front',
  variant = 'gradeA',
  width = 280,
  height = 220,
  showOverlay = false,
  measurements = null,
  showBadge = true,
  style,
}) {
  const isRetake = variant === 'retake';
  const isUncertain = variant === 'uncertain';
  const isGradeB = variant === 'gradeB';
  const showScaleCard = !isRetake && view !== 'top';

  const renderScaleCard = (x, y, scale = 1) => (
    <G transform={`translate(${x}, ${y}) scale(${scale})`}>
      <Rect x={0} y={0} width={28} height={66} rx={3} fill="#FFFFFF" stroke="#182C26" strokeWidth={1.2} />
      {/* Checkerboard calibration squares */}
      <Rect x={4} y={5} width={6} height={6} fill="#182C26" />
      <Rect x={16} y={5} width={6} height={6} fill="#182C26" />
      <Rect x={10} y={11} width={6} height={6} fill="#182C26" />
      <Rect x={4} y={17} width={6} height={6} fill="#182C26" />
      <Rect x={16} y={17} width={6} height={6} fill="#182C26" />
      {/* Centimeter ruler ticks */}
      {[28, 34, 40, 46, 52, 58].map((ty, i) => (
        <Line
          key={ty}
          x1={4}
          y1={ty}
          x2={i % 2 === 0 ? 15 : 10}
          y2={ty}
          stroke="#182C26"
          strokeWidth={1.2}
        />
      ))}
      <SvgText x={14} y={64} fontSize={5.5} fontWeight="bold" fill="#246B50" textAnchor="middle">
        SCALE
      </SvgText>
    </G>
  );

  const renderTopView = () => (
    <G>
      {/* Nursery soil / polybag rim from above */}
      <Circle cx={140} cy={112} r={54} fill="#26312D" />
      <Circle cx={140} cy={112} r={47} fill="#5C4433" />
      {/* Top of coconut husk */}
      <Ellipse cx={140} cy={112} rx={26} ry={22} fill="#8C6239" stroke="#6B4827" strokeWidth={1.5} />
      {/* Radiating coconut seedling leaves */}
      {[
        { rot: -35, len: 74, split: !isGradeB },
        { rot: 30, len: 78, split: !isGradeB },
        { rot: 100, len: 68, split: false },
        { rot: 165, len: 72, split: false },
        { rot: -110, len: 66, split: false },
        { rot: -160, len: 62, split: false },
      ]
        .slice(0, isGradeB ? 4 : 6)
        .map((lf, idx) => (
          <G key={idx} transform={`translate(140, 112) rotate(${lf.rot})`}>
            <Path
              d={`M 0 0 Q ${lf.len * 0.45} -15 ${lf.len} -2 Q ${lf.len * 0.5} 14 0 0 Z`}
              fill={idx % 2 === 0 ? '#2E7D57' : '#3E9A6C'}
              stroke="#194D38"
              strokeWidth={1}
            />
            <Line x1={0} y1={0} x2={lf.len * 0.94} y2={-1} stroke="#A8D8B2" strokeWidth={1.2} />
            {lf.split ? (
              <G>
                <Line x1={lf.len * 0.45} y1={-1} x2={lf.len * 0.62} y2={-11} stroke="#1B543D" strokeWidth={1.2} />
                <Line x1={lf.len * 0.6} y1={-1} x2={lf.len * 0.78} y2={10} stroke="#1B543D" strokeWidth={1.2} />
              </G>
            ) : null}
          </G>
        ))}
      <Circle cx={140} cy={112} r={7} fill="#1E5D42" />
    </G>
  );

  const renderCollarView = () => {
    const collarW = isGradeB ? 22 : 30;
    return (
      <G>
        {/* Polybag top rim & soil */}
        <Rect x={42} y={134} width={196} height={74} rx={8} fill="#26312D" />
        <Ellipse cx={140} cy={136} rx={96} ry={18} fill="#5C4433" />
        {/* Coconut husk base emerging from soil */}
        <Ellipse cx={140} cy={138} rx={56} ry={26} fill="#8C6239" stroke="#6B4827" strokeWidth={2} />
        {/* Collar region */}
        <Path
          d={`M ${140 - collarW / 2} 130 Q ${140 - collarW / 2 - 4} 84 ${140 - collarW / 2 + 2} 42 L ${140 + collarW / 2 - 2} 42 Q ${140 + collarW / 2 + 4} 84 ${140 + collarW / 2} 130 Z`}
          fill="#4A8F5E"
          stroke="#1E5940"
          strokeWidth={1.6}
        />
        {/* Fibrous leaf sheaths */}
        <Path d={`M ${140 - collarW / 2 + 2} 118 Q 140 105 ${140 + collarW / 2 - 2} 118`} stroke="#8B6B46" strokeWidth={3} fill="none" />
        <Path d={`M ${140 - collarW / 2 + 3} 96 Q 140 84 ${140 + collarW / 2 - 3} 96`} stroke="#2B6B4D" strokeWidth={2.2} fill="none" />
        {/* Upper leaf bases */}
        <Path d="M 126 52 Q 96 28 66 16" stroke="#2D7E58" strokeWidth={8} strokeLinecap="round" fill="none" />
        <Path d="M 154 52 Q 184 28 214 16" stroke="#368E64" strokeWidth={8} strokeLinecap="round" fill="none" />
        <Path d="M 140 44 L 140 8" stroke="#4AA574" strokeWidth={7} strokeLinecap="round" />

        {/* Soil mound obstruction in Uncertain scenario */}
        {isUncertain ? (
          <G>
            <Path
              d="M 86 142 Q 112 96 144 102 Q 178 98 196 142 Z"
              fill="#6E523D"
              stroke="#4D3727"
              strokeWidth={1.5}
            />
            <Rect
              x={96}
              y={90}
              width={88}
              height={42}
              rx={8}
              fill="rgba(232,171,82,0.22)"
              stroke="#D99326"
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
            <SvgText x={140} y={115} fontSize={8.5} fontWeight="bold" fill="#FFF8E8" textAnchor="middle">
              COLLAR OBSCURED
            </SvgText>
          </G>
        ) : null}

        {showScaleCard ? renderScaleCard(222, 62, 1.05) : null}
      </G>
    );
  };

  const renderFullSeedling = () => {
    const isSide = view === 'side';
    const collarHalf = isGradeB ? 8 : 11.5;
    const tilt = isRetake ? 'rotate(-7 140 120)' : '';
    const opacity = isRetake ? 0.62 : 1;

    return (
      <G transform={tilt} opacity={opacity}>
        {/* Ground shadow */}
        <Ellipse cx={136} cy={196} rx={68} ry={9} fill="rgba(18,61,50,0.14)" />

        {/* Nursery polybag */}
        <Path
          d="M 96 146 L 103 194 Q 136 202 169 194 L 176 146 Z"
          fill="#26322E"
          stroke="#151D1A"
          strokeWidth={1.5}
        />
        <Ellipse cx={136} cy={146} rx={40} ry={8} fill="#5C4433" />

        {/* Mature coconut nut resting in polybag */}
        <Ellipse
          cx={isSide ? 140 : 136}
          cy={142}
          rx={isSide ? 28 : 24}
          ry={17}
          fill="#8C6239"
          stroke="#684624"
          strokeWidth={1.5}
        />
        <Path d="M 118 142 Q 136 150 156 142" stroke="#6E4B28" strokeWidth={1.2} fill="none" />

        {/* Collar stem base */}
        <Path
          d={`M ${136 - collarHalf} 135 Q ${136 - collarHalf - 1} 114 ${136 - collarHalf + 2} 96 L ${136 + collarHalf - 2} 96 Q ${136 + collarHalf + 1} 114 ${136 + collarHalf} 135 Z`}
          fill="#3E855B"
          stroke="#1E523A"
          strokeWidth={1.4}
        />

        {/* Soil obstruction mound for Uncertain scenario */}
        {isUncertain ? (
          <Path d="M 106 148 Q 124 114 140 118 Q 158 115 168 148 Z" fill="#6E523D" stroke="#4D3727" strokeWidth={1.2} />
        ) : null}

        {/* Coconut seedling arching leaves */}
        {/* Lower left frond */}
        <Path
          d={isSide ? 'M 134 102 Q 100 84 68 96 Q 94 70 134 94 Z' : 'M 132 104 Q 88 86 58 106 Q 82 68 132 94 Z'}
          fill="#246B50"
          stroke="#164734"
          strokeWidth={1.1}
        />
        {/* Lower right frond */}
        <Path
          d={isSide ? 'M 138 102 Q 178 86 206 102 Q 182 70 138 94 Z' : 'M 140 104 Q 184 86 214 106 Q 190 68 140 94 Z'}
          fill="#2B7A5B"
          stroke="#164734"
          strokeWidth={1.1}
        />
        {/* Mid left frond (split pinnate for Grade A) */}
        <Path
          d="M 134 98 Q 96 58 68 58 Q 102 42 136 86 Z"
          fill="#358C64"
          stroke="#1B563E"
          strokeWidth={1.1}
        />
        {/* Mid right frond (split pinnate for Grade A) */}
        <Path
          d="M 138 98 Q 176 58 204 58 Q 170 42 136 86 Z"
          fill="#3D9A6E"
          stroke="#1B563E"
          strokeWidth={1.1}
        />

        {/* Extra upper leaves + split leaflet notches for healthy 6-leaf Grade A seedling */}
        {!isGradeB ? (
          <G>
            <Path d="M 135 94 Q 112 46 98 26 Q 124 38 137 82 Z" fill="#46A677" stroke="#1E5F43" strokeWidth={1} />
            <Path d="M 137 94 Q 160 46 174 26 Q 148 38 135 82 Z" fill="#4EB080" stroke="#1E5F43" strokeWidth={1} />
            {/* Split leaflet cuts on top two fronds */}
            <Line x1={116} y1={52} x2={104} y2={48} stroke="#EAF3EC" strokeWidth={1.6} />
            <Line x1={156} y1={52} x2={168} y2={48} stroke="#EAF3EC" strokeWidth={1.6} />
          </G>
        ) : null}

        {/* Central spear leaf */}
        <Path d="M 136 92 Q 134 52 136 22 Q 140 52 138 92 Z" fill="#5FC08D" stroke="#246B50" strokeWidth={1} />

        {/* Reference scale card beside polybag */}
        {showScaleCard ? renderScaleCard(214, 124, 1) : null}

        {/* Retake blur / missing scale card indicator */}
        {isRetake ? (
          <G>
            <Rect
              x={204}
              y={122}
              width={46}
              height={68}
              rx={6}
              fill="rgba(201,75,62,0.12)"
              stroke="#C94B3E"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
            <SvgText x={227} y={154} fontSize={7.5} fontWeight="bold" fill="#A53528" textAnchor="middle">
              NO SCALE
            </SvgText>
            <SvgText x={227} y={165} fontSize={7.5} fontWeight="bold" fill="#A53528" textAnchor="middle">
              CARD
            </SvgText>
          </G>
        ) : null}
      </G>
    );
  };

  // Simulated measurement overlay guides (height line, collar caliper, leaf pins)
  const renderOverlay = () => {
    if (!showOverlay) return null;

    if (isUncertain) {
      return (
        <G>
          <Rect
            x={104}
            y={112}
            width={64}
            height={34}
            rx={8}
            fill="rgba(217,147,38,0.22)"
            stroke="#D99326"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <Rect x={72} y={152} width={128} height={20} rx={10} fill="#9A6414" />
          <SvgText x={136} y={165} fontSize={8.5} fontWeight="bold" fill="#FFFFFF" textAnchor="middle">
            Collar Girth: Low Reliability
          </SvgText>
        </G>
      );
    }

    if (!measurements) return null;

    return (
      <G>
        {/* Height measurement vertical line on left */}
        <Line x1={38} y1={24} x2={38} y2={136} stroke="#123D32" strokeWidth={1.8} strokeDasharray="4 3" />
        <Line x1={31} y1={24} x2={45} y2={24} stroke="#123D32" strokeWidth={2} />
        <Line x1={31} y1={136} x2={45} y2={136} stroke="#123D32" strokeWidth={2} />
        <Rect x={6} y={68} width={62} height={22} rx={11} fill="#123D32" />
        <SvgText x={37} y={82} fontSize={9.5} fontWeight="bold" fill="#FFFFFF" textAnchor="middle">
          {measurements.height} cm
        </SvgText>

        {/* Collar girth horizontal calliper */}
        <Line x1={116} y1={124} x2={156} y2={124} stroke="#D3AB68" strokeWidth={2.5} />
        <Circle cx={116} cy={124} r={3.5} fill="#D3AB68" />
        <Circle cx={156} cy={124} r={3.5} fill="#D3AB68" />
        <Rect x={162} y={113} width={86} height={22} rx={11} fill="#D3AB68" />
        <SvgText x={205} y={127} fontSize={9} fontWeight="bold" fill="#123D32" textAnchor="middle">
          Collar {measurements.collarGirth} cm
        </SvgText>

        {/* Leaf count badge near crown */}
        <Rect x={176} y={22} width={96} height={22} rx={11} fill="rgba(36,107,80,0.92)" />
        <SvgText x={224} y={36} fontSize={8.8} fontWeight="bold" fill="#FFFFFF" textAnchor="middle">
          {measurements.leafCount} leaves · {measurements.splitLeaves} split
        </SvgText>
      </G>
    );
  };

  return (
    <View style={[styles.wrap, { width, height }, style]}>
      <Svg width={width} height={height} viewBox="0 0 280 216">
        <Defs>
          <SvgGrad id="nurseryBg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={isRetake ? '#F3ECE8' : '#EBF4EE'} />
            <Stop offset="100%" stopColor={isRetake ? '#E5DAD4' : '#DCECE1'} />
          </SvgGrad>
        </Defs>
        <Rect x={0} y={0} width={280} height={216} fill="url(#nurseryBg)" />
        {/* Soft nursery bench horizon */}
        {view !== 'top' && view !== 'collar' ? (
          <Rect x={0} y={178} width={280} height={38} fill="rgba(18,61,50,0.06)" />
        ) : null}

        {view === 'top'
          ? renderTopView()
          : view === 'collar'
          ? renderCollarView()
          : renderFullSeedling()}

        {renderOverlay()}
      </Svg>

      {showBadge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {showOverlay ? 'SIMULATED OVERLAY · ILLUSTRATION' : 'SAMPLE ILLUSTRATION'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: colors.mint,
  },
  badge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(11,42,34,0.72)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    letterSpacing: 0.7,
    color: '#FFFFFF',
  },
});
