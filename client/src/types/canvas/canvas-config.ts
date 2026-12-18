import { type Dimension } from "../dimension";

export type CanvasConfig = Dimension & {
  canvasCode: string;
  public: boolean;
  ownerId: string;
};
