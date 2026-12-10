/** A picture customers can pick for their account */
declare type Avatar = {
  id: string;
  imagePath: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  /** How many customers picked it */
  userCount: number;
  createdAt: string;
  updatedAt: string;
};

declare type AvatarStatus = "active" | "inactive";
