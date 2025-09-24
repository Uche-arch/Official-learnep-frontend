export type LikertType = 'agreement' | 'frequency' | 'satisfaction' | 'likelihood' | 'quality';

export interface LikertScaleData {
  id: string;
  type: LikertType;
  question: string;
  selectedValue: string;
}

export interface LikertOption {
  label: string;
  value: string;
}

export const LikertOptions: Record<LikertType, LikertOption[]> = {
  agreement: [
    { label: 'Strongly Disagree', value: '1' },
    { label: 'Disagree', value: '2' },
    { label: 'Neutral', value: '3' },
    { label: 'Agree', value: '4' },
    { label: 'Strongly Agree', value: '5' },
  ],
  frequency: [
    { label: 'Never', value: '1' },
    { label: 'Rarely', value: '2' },
    { label: 'Sometimes', value: '3' },
    { label: 'Often', value: '4' },
    { label: 'Always', value: '5' },
  ],
  satisfaction: [
    { label: 'Very Unsatisfied', value: '1' },
    { label: 'Unsatisfied', value: '2' },
    { label: 'Neutral', value: '3' },
    { label: 'Satisfied', value: '4' },
    { label: 'Very satisfied', value: '5' },
  ],
  likelihood: [
    { label: 'Very Unlikely', value: '1' },
    { label: 'Unlikely', value: '2' },
    { label: 'Neutral', value: '3' },
    { label: 'Likely', value: '4' },
    { label: 'Very Likely', value: '5' },
  ],
  quality: [
    { label: 'Very Poor', value: '1' },
    { label: 'Poor', value: '2' },
    { label: 'Average', value: '3' },
    { label: 'Good', value: '4' },
    { label: 'Excellent', value: '5' },
  ]
};