import { type Point } from "./point";

export type Stroke = {
  points: Point[];
  color: string;
  width: number;
  erase: boolean;
};

export type ServerStroke = {
  id: string;
  canvas_id: string;
  author_id: string;
  points: Point[];
  color: string;
  brush_width: number;
  erase: boolean;
  created_at: Date;
};
