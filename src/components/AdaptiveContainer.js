import { View, StyleSheet } from 'react-native';
import { useAdaptiveLayout } from '../hooks/useAdaptiveLayout';

export default function AdaptiveContainer({ children, style }) {
  const { contentMaxWidth, adaptivePadding, width } = useAdaptiveLayout();
  
  const containerStyle = {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: contentMaxWidth,
    paddingHorizontal: adaptivePadding,
  };
  
  return (
    <View style={[containerStyle, style]}>
      {children}
    </View>
  );
}
