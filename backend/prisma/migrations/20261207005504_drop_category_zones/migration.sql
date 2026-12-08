/*
  Warnings:

  - You are about to drop the `_CategoryToZone` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_CategoryToZone" DROP CONSTRAINT "_CategoryToZone_A_fkey";

-- DropForeignKey
ALTER TABLE "_CategoryToZone" DROP CONSTRAINT "_CategoryToZone_B_fkey";

-- DropTable
DROP TABLE "_CategoryToZone";
