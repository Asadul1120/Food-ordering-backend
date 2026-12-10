import type { Prisma } from "../../generated/prisma/client.ts";

import { prisma } from "../../lib/prisma.ts";
import { AppError } from "../../utils/AppError.ts";

import type { IUpdateContentPageInput } from "./content-page.interface.ts";

// Fields returned to admin.
const adminSelect = {
  id: true,
  slug: true,
  eyebrow: true,
  title: true,
  description: true,
  sections: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ContentPageSelect;

// Fields returned to public website.
const publicSelect = {
  slug: true,
  eyebrow: true,
  title: true,
  description: true,
  sections: true,
  isPublished: true,
  updatedAt: true,
} satisfies Prisma.ContentPageSelect;

// Get a public page.
const GetPublicPage = async (slug: string) => {
  const page = await prisma.contentPage.findUnique({
    where: { slug },
    select: publicSelect,
  });

  if (!page || !page.isPublished) {
    throw new AppError(404, "Page not found");
  }

  // Do not expose the publishing status publicly.
  return {
    slug: page.slug,
    eyebrow: page.eyebrow,
    title: page.title,
    description: page.description,
    sections: page.sections,
    updatedAt: page.updatedAt,
  };
};

// Get one page for admin editing.
const GetAdminPage = async (slug: string) => {
  const page = await prisma.contentPage.findUnique({
    where: { slug },
    select: adminSelect,
  });

  if (!page) {
    throw new AppError(404, "Content page not found");
  }

  return page;
};

// Create or update page content.
const UpdateContentPage = async (
  slug: string,
  payload: IUpdateContentPageInput,
) => {
  const updatedPage = await prisma.contentPage.upsert({
    where: { slug },

    create: {
      slug,
      eyebrow: payload.eyebrow,
      title: payload.title,
      description: payload.description,
      sections: payload.sections as Prisma.InputJsonValue,
      isPublished: payload.isPublished,
    },

    update: {
      eyebrow: payload.eyebrow,
      title: payload.title,
      description: payload.description,

      sections: payload.sections as Prisma.InputJsonValue,

      isPublished: payload.isPublished,
    },

    select: adminSelect,
  });

  return updatedPage;
};

export const contentPageService = {
  GetPublicPage,
  GetAdminPage,
  UpdateContentPage,
};
