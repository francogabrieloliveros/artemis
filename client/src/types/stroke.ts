import { type Point } from "./point";

export type Stroke = {
  id?: string;
  points: Point[];
  color: string;
  width: number;
  erase: boolean;
};
