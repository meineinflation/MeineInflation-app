import { useWindowDimensions } from 'react-native';

export const useAdaptiveLayout = () => {
  const { width, height } = useWindowDimensions();
  
  const smallestWidth = Math.min(width, height);
  const isLargeScreen = smallestWidth >= 600;
  const isLandscape = width > height;
  
  const sizeClass = width < 600 ? 'compact' : width < 840 ? 'medium' : 'expanded';
  
  const getAdaptivePadding = () => {
    if (sizeClass === 'expanded') return 32;
    if (sizeClass === 'medium') return 24;
    return 16;
  };
  
  const getContentMaxWidth = () => {
    if (sizeClass === 'expanded') return 1200;
    if (sizeClass === 'medium') return 840;
    return width;
  };
  
  const getColumns = () => {
    if (sizeClass === 'expanded' && isLandscape) return 3;
    if (sizeClass === 'medium') return 2;
    return 2;
  };
  
  return {
    width,
    height,
    isLargeScreen,
    isLandscape,
    sizeClass,
    adaptivePadding: getAdaptivePadding(),
    contentMaxWidth: getContentMaxWidth(),
    columns: getColumns(),
  };
};
