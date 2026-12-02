import { SampleCropItem } from '../types';

export const SAMPLE_CROPS: SampleCropItem[] = [
  {
    id: 'sunflower',
    label: 'Sunflower',
    emoji: '🌻',
    subtitle: 'Healthy bloom',
    filename: 'Sunflower___healthy_test.jpg',
    asset: require('../../assets/samples/Sunflower___healthy_test.jpg'),
  },
  {
    id: 'rice',
    label: 'Rice (Paddy)',
    emoji: '🌾',
    subtitle: 'Panicle scan',
    filename: 'Rice___healthy_test.jpg',
    asset: require('../../assets/samples/Rice___healthy_test.jpg'),
  },
  {
    id: 'tomato-blight',
    label: 'Tomato Blight',
    emoji: '🍅',
    subtitle: 'Early blight',
    filename: 'Tomato___Early_blight_test.jpg',
    asset: require('../../assets/samples/Tomato___Early_blight_test.jpg'),
  },
  {
    id: 'potato-blight',
    label: 'Potato Blight',
    emoji: '🥔',
    subtitle: 'Late blight',
    filename: 'Potato___Late_blight_test.jpg',
    asset: require('../../assets/samples/Potato___Late_blight_test.jpg'),
  },
  {
    id: 'corn-healthy',
    label: 'Healthy Corn',
    emoji: '🌽',
    subtitle: 'Maize leaf',
    filename: 'Corn_(maize)___healthy_test.jpg',
    asset: require('../../assets/samples/Corn_(maize)___healthy_test.jpg'),
  },
  {
    id: 'apple-scab',
    label: 'Apple Scab',
    emoji: '🍏',
    subtitle: 'Fungal scab',
    filename: 'Apple___Apple_scab_test.jpg',
    asset: require('../../assets/samples/Apple___Apple_scab_test.jpg'),
  },
];
