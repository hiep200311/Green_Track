import { LucideIcon } from 'lucide-react';

export interface Point {
  x: number;
  y: number;
  value: number;
  label: string;
}

export interface InteractiveChartProps {
  data?: number[];
  color?: string;
  id: string;
  yLabels?: string[];
  xLabels?: string[];
  maxY?: number;
}

export interface BarData {
  label: string;
  value: number;
  color: string;
}

export interface Slice {
  label: string;
  value: number;
  color: string;
}

export interface ActivityData {
  icon: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>>;
  label: string;
  val: string;
  unit: string;
  color: string;
}

export interface AlertData {
  text: string;
  type: 'critical' | 'warning';
}
