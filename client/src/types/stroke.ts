import { type Point } from "./point";

export type Stroke = {
  points: Point[];
  color: string;
  width: number;
  erase: boolean;
};
