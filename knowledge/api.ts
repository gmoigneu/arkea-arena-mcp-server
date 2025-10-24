"use server";
import moment from "moment";
import { parseCookies } from "nookies";
import qs from "qs";

import type {
  AccessPage,
  Announcement,
  AnnouncementModal,
  AProposBlock,
  Article,
  Artist,
  ContactFormData,
  Event,
  EventLink,
  EventLinksBlock,
  EventPage,
  FAQPage,
  FAQQuestion,
  Homepage,
  Hotel,
  LoginResponse,
  Navigation,
  NewPasswordFormData,
  Order,
  Page,
  Partner,
  PMRQuestion,
  Producer,
  ProducerPage,
  RegisterFormData,
  ResetPasswordFormData,
  ResetPasswordResponse,
  Slide,
  Tag,
  Trailer,
  Variable,
} from "@/types/types";

import config from "@/lib/config";

// import { SearchClient as TypesenseSearchClient } from "typesense";

/**
 * Fetches data from the given URL.
 * Caching is now handled by Varnish at the infrastructure level.
 * @param url The URL to fetch.
 * @returns The fetched data.
 */
async function fetchWithCache<T>(
  url: string,
): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch data (${res.status}): ${errorText || res.statusText}`, { cause: res.statusText });
  }

  const data = await res.json();

  return data.data as T;
}

export async function getVariables(): Promise<Variable[]> {
  const res: Variable[] = await fetchWithCache(
    `${config.strapi.toString()}/api/variables`,
  );
  return res;
}

export async function getVariable(name: string): Promise<Variable> {
  const res: Variable[] = await fetchWithCache(
    `${config.strapi.toString()}/api/variables?filters[name][$eq]=${name}`,
  );
  return res[0];
}

export async function getSlides(): Promise<Slide[]> {
  const query = qs.stringify({
    populate: [
      "event",
      "banner_image",
      "event.banner_image",
      "event.sessions",
      "event.artist",
      "event.square_image",
    ],
    sort: "priority:asc",
  });

  const res: Slide[] = await fetchWithCache(
    `${config.strapi.toString()}/api/slides?${query}`,
  );
  return res;
}

export async function getTopNavigation(): Promise<Navigation> {
  const res = await fetchWithCache(
    `${config.strapi.toString()}/api/top-navigation?pLevel=5`,
  );

  return res as Navigation;
}

export async function getFooterNavigation(): Promise<Navigation> {
  const query = qs.stringify({
    populate: [
      "items.title",
      "items.to",
      "items.title",
      "items.to",
      "items.icon",
      "items.page",
      "items.display_as_icon",
      "items.items.page",
      "items.items.title",
      "items.items.to",
      "items.items.icon",
      "items.items.display_as_icon",
      "items.items.page",
    ],
  });

  const res = await fetchWithCache(
    `${config.strapi.toString()}/api/footer-navigation?${query}`,
  );

  return res as Navigation;
}

export async function getPageBySlug(slug: string): Promise<Page> {
  const query = qs.stringify({
    populate: ["content", "seo", "seo.metaSocial", "seo.metaImage"],
  });

  const res: Page[] = await fetchWithCache(
    `${config.strapi.toString()}/api/pages?filters[slug][$eq]=${slug}&${query}&pLevel=5`,
  );

  return res[0];
}

export async function getPages(): Promise<Page[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 1000,
    },
    sort: "title:asc",
    populate: ["seo", "seo.metaSocial", "seo.metaImage"],
  });

  const res: Page[] = await fetchWithCache(
    `${config.strapi.toString()}/api/pages?&${query}`,
  );

  return res;
}

export async function getArtists(): Promise<Artist[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 1000,
    },
    sort: "name:asc",
    populate: ["main_image"],
  });

  const res: Artist[] = await fetchWithCache(
    `${config.strapi.toString()}/api/artists?&${query}`,
  );

  return res;
}

export async function getProducers(): Promise<Producer[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 1000,
    },
    sort: "name:asc",
    populate: ["main_image"],
  });

  const res: Producer[] = await fetchWithCache(
    `${config.strapi.toString()}/api/producers?&${query}`,
  );

  return res;
}

export async function getProducerBySlug(slug: string): Promise<Producer> {
  const query = qs.stringify({
    filters: {
      slug: {
        $eq: slug,
      },
    },
  });

  const res: Producer[] = await fetchWithCache(
    `${config.strapi.toString()}/api/producers?${query}&pLevel=2`,
  );

  return res[0];
}

export async function getEventsByProducer(id: number): Promise<Event[]> {
  const query = qs.stringify({
    filters: {
      $or: [
        {
          producers: {
            id: {
              $eq: id,
            },
          },
        },
        {
          producers_agreememt: {
            id: {
              $eq: id,
            },
          },
        },
      ],
    },
    populate: ["artist", "sessions", "square_image", "banner_image", "background_image", "gallery", "seo", "seo.metaSocial", "seo.metaImage", "tags", "informations", "informations.partners", "producers", "producers_agreememt"],
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res;
}

export async function getArticles(): Promise<Article[]> {
  const query = qs.stringify({
    sort: ["publication_date:desc"],
    filters: {
      publication_date: {
        $lte: new Date().toISOString(),
      },
    },
  });
  const res: Article[] = await fetchWithCache(
    `${config.strapi.toString()}/api/articles?pLevel=5&${query}`,
  );

  return res;
}

export async function getArticleBySlug(slug: string): Promise<Article> {
  const res: Article[] = await fetchWithCache(
    `${config.strapi.toString()}/api/articles?filters[slug][$eq]=${slug}&pLevel=5`,
  );

  return res[0];
}

export async function getArtistBySlug(slug: string): Promise<Artist> {
  const query = qs.stringify({
    filters: {
      slug: {
        $eq: slug,
      },
    },
  });

  const res: Artist[] = await fetchWithCache(
    `${config.strapi.toString()}/api/artists?${query}&pLevel=2`,
  );

  return res[0];
}

export async function getEventBySlug(slug: string): Promise<Event> {
  const query = qs.stringify({
    filters: {
      slug: {
        $eq: slug,
      },
    },
    populate: [
      "artist",
      "sessions",
      "square_image",
      "banner_image",
      "background_image",
      "gallery",
      "seo",
      "seo.metaSocial",
      "seo.metaImage",
      "tags",
      "informations",
      "informations.partners",
      "producers",
      "producers_agreememt",
    ],
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res[0];
}

export async function getEventsByArtist(id: number): Promise<Event[]> {
  const query = qs.stringify({
    filters: {
      artist: {
        id: {
          $eq: id,
        },
      },
    },
    populate: ["artist", "sessions"],
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res;
}

export async function getTrailerByEventId(id: number): Promise<Trailer | null> {
  const res: Trailer[] = await fetchWithCache(
    `${config.strapi.toString()}/api/trailers?status=published&filters[event][id][$eq]=${id}`,
  );

  return res[0] || null;
}

export async function getTrailers(): Promise<Trailer[]> {
  const query = qs.stringify({
    populate: ["event"],
    pagination: {
      page: 1,
      pageSize: 1000,
    },
    status: "published",
  });

  const res: Trailer[] = await fetchWithCache(
    `${config.strapi.toString()}/api/trailers?${query}`,
  );

  return res;
}

export async function getEvents(): Promise<Event[]> {
  const query = qs.stringify({
    populate: ["artist", "sessions", "square_image", "tags"],
    filters: {
      sessions: {
        date: {
          $gte: moment().startOf("day").utcOffset("+0000", true).toISOString(),
        },
      },
    },
    sort: "sessions.date:asc, sessions.time:asc",
    pagination: {
      page: 1,
      pageSize: 1000,
    },
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res;
}

export async function getAllEvents(): Promise<Event[]> {
  const query = qs.stringify({
    populate: ["artist", "sessions", "square_image", "tags"],
    sort: "sessions.date:asc, sessions.time:asc",
    pagination: {
      page: 1,
      pageSize: 1000,
    },
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res;
}

export async function getPastEvents(): Promise<Event[]> {
  const query = qs.stringify({
    populate: ["artist", "sessions", "square_image", "tags"],
    filters: {
      sessions: {
        date: {
          $lt: moment().startOf("day").utcOffset("+0000", true).toISOString(),
        },
      },
    },
    sort: "sessions.date:desc, sessions.time:desc",
    pagination: {
      page: 1,
      pageSize: 1000,
    },
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res;
}

export async function getHomepage(): Promise<Homepage> {
  const res: Homepage = await fetchWithCache(
    `${config.strapi.toString()}/api/homepage?pLevel=5`,
  );

  return res;
}

export async function getAccessPage(): Promise<AccessPage> {
  const res: AccessPage = await fetchWithCache(
    `${config.strapi.toString()}/api/access-page?pLevel=5`,
  );

  return res;
}

export async function getAProposBlock(): Promise<AProposBlock> {
  const res: AProposBlock = await fetchWithCache(
    `${config.strapi.toString()}/api/a-propos-block?pLevel=2`,
  );

  return res;
}

export async function getFAQPage(): Promise<FAQPage> {
  const res: FAQPage = await fetchWithCache(
    `${config.strapi.toString()}/api/faq-page?pLevel=4`,
  );

  return res;
}

export async function getFAQQuestions(): Promise<FAQQuestion[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 1000,
    },
  });

  const res: FAQQuestion[] = await fetchWithCache(
    `${config.strapi.toString()}/api/faqs?pLevel=2&${query}`,
  );

  return res;
}

export async function getPMRQuestions(): Promise<PMRQuestion[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 1000,
    },
  });

  const res: PMRQuestion[] = await fetchWithCache(
    `${config.strapi.toString()}/api/pmr-questions?pLevel=2&${query}`,
  );

  return res;
}

export async function getHotels(): Promise<Hotel[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 1000,
    },
    populate: ["image"],
  });

  const res: Hotel[] = await fetchWithCache(
    `${config.strapi.toString()}/api/hotels?${query}`,
  );

  return res;
}

export async function sendContactForm(formData: ContactFormData) {
  const res = await fetch(`${config.strapi.toString()}/api/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  if (!res.ok) {
    throw new Error("Failed to send message", { cause: res.statusText });
  }

  const data = await res.json();
  return data;
}

export async function getPartners(): Promise<Partner[]> {
  const query = qs.stringify({
    populate: ["logo_dark", "logo_light"],
  });

  const res: Partner[] = await fetchWithCache(
    `${config.strapi.toString()}/api/partners?${query}`,
  );

  return res;
}

export async function getAnnouncement(): Promise<Announcement> {
  const query = qs.stringify({
    filters: {
      from: {
        $lte: new Date().toISOString(),
      },
      to: {
        $gte: new Date().toISOString(),
      },
    },
    limit: 1,
  });

  const res: Announcement[] = await fetchWithCache(
    `${config.strapi.toString()}/api/announcements?pLevel=1&${query}`,
  );

  return res[0];
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return await fetch(`${config.strapi.toString()}/api/auth/local`, {
    method: "POST",
    // credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ identifier: email, password }),
  }).then((response) => {
    if (!response.ok) {
      if (response.status === 400) {
        throw new Error("Identifiant ou mot de passe incorrect");
      }
      else {
        throw new Error("Impossible de se connecter", {
          cause: response.statusText,
        });
      }
    }
    return response.json();
  });
}

export async function register(
  formData: RegisterFormData,
): Promise<
  LoginResponse | { error: { status: number; name: string; message: string } }
> {
  return await fetch(`${config.strapi.toString()}/api/auth/local/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  })
    .then((response) => {
      return response.json();
    })
    .catch((error) => {
      throw new Error("Failed to register", { cause: error });
    });
}

export async function resetPassword(
  resetPasswordData: ResetPasswordFormData,
): Promise<
  | ResetPasswordResponse
  | { error: { status: number; name: string; message: string } }
> {
  return await fetch(`${config.strapi.toString()}/api/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(resetPasswordData),
  });
}

export async function newPassword(
  newPasswordData: NewPasswordFormData,
): Promise<LoginResponse> {
  return await fetch(`${config.strapi.toString()}/api/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newPasswordData),
  }).then((response) => {
    return response.json();
  });
}

export async function getWishlist(): Promise<Event[]> {
  const token = parseCookies().token;
  const res = await fetch(`${config.strapi.toString()}/api/wishlist`, {
    // credentials: "include",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch data", { cause: res.statusText });
  }

  const data = await res.json();
  return data.data;
}

export async function addToWishlist({ event }: { event: Event }) {
  const token = parseCookies().token;
  await fetch(`${config.strapi.toString()}/api/wishlist`, {
    method: "POST",
    // credentials: "include",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ event_id: event.documentId }),
  }).then((response) => {
    if (!response.ok) {
      throw new Error("Erreur lors de l'ajout de l'évènement à la wishlist", {
        cause: response.statusText,
      });
    }
  });
}

export async function removeFromWishlist({ event }: { event: Event }) {
  const token = parseCookies().token;
  await fetch(`${config.strapi.toString()}/api/wishlist/${event.documentId}`, {
    method: "DELETE",
    // credentials: "include",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then((response) => {
    if (!response.ok) {
      throw new Error(
        "Erreur lors de la suppression de l'évènement de la wishlist",
        {
          cause: response.statusText,
        },
      );
    }
  });
}

export async function getOrders(): Promise<Order[]> {
  const token = parseCookies().token;
  const res = await fetch(`${config.strapi.toString()}/api/orders`, {
    // credentials: "include",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch data", { cause: res.statusText });
  }

  const data = await res.json();
  return data.data;
}

export async function getEventLinks(): Promise<EventLink[]> {
  const res: EventLinksBlock = await fetchWithCache(
    `${config.strapi.toString()}/api/event-links-block?pLevel=3`,
  );
  return res.links;
}

export async function getEventPage(): Promise<EventPage> {
  const query = qs.stringify({
    populate: ["content"],
  });

  const res: EventPage = await fetchWithCache(
    `${config.strapi.toString()}/api/event-page?${query}&pLevel=5`,
  );

  return res;
}

export async function getProducerPage(): Promise<ProducerPage> {
  const query = qs.stringify({
    populate: ["content"],
  });

  const res: ProducerPage = await fetchWithCache(
    `${config.strapi.toString()}/api/producer-page?${query}&pLevel=5`,
  );

  return res;
}

export async function getAnnouncementModal(): Promise<AnnouncementModal> {
  const res: AnnouncementModal = await fetchWithCache(
    `${config.strapi.toString()}/api/announcement-modal?pLevel=5`,
  );

  return res;
}

// Dynamic list

// function getTypesenseClient() {
//   const client = new TypesenseSearchClient({
//     nodes: [
//       {
//         host: process.env.NEXT_PUBLIC_TYPESENSE_HOST || "localhost",
//         port: parseInt(process.env.NEXT_PUBLIC_TYPESENSE_PORT || "8108"),
//         protocol: process.env.NEXT_PUBLIC_TYPESENSE_SCHEME || "http",
//       },
//     ],
//     apiKey: process.env.NEXT_PUBLIC_TYPESENSE_KEY || "arkea",
//     connectionTimeoutSeconds: 2,
//   });

//   return client;
// }

export async function getNextEvents(): Promise<Event[]> {
  const query = qs.stringify({
    populate: ["artist", "sessions", "square_image", "tags"],
    filters: {
      sessions: {
        date: {
          $gte: moment().startOf("day").utcOffset("+0000", true).toISOString(),
        },
      },
    },
    sort: "sessions.date:asc, sessions.time:asc",
    pagination: {
      page: 1,
      pageSize: 10,
    },
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/events?${query}`,
  );

  return res;
}

export async function getRelatedEvents(_event: Event): Promise<Event[]> {
  const event = await getEventBySlug(_event.slug);
  const query = qs.stringify({
    eventId: event.documentId,
    genre: event.genre,
    tags: event.tags?.map(tag => tag.id),
  });

  const res: Event[] = await fetchWithCache(
    `${config.strapi.toString()}/api/related-events?${query}`,
  );

  return res;
}

export async function getRelatedArtists(_event: Event): Promise<Artist[]> {
  const query = qs.stringify({
    pagination: {
      page: 1,
      pageSize: 10,
    },
    sort: "name:asc",
    populate: ["main_image"],
  });

  const res: Artist[] = await fetchWithCache(
    `${config.strapi.toString()}/api/artists?&${query}`,
  );

  return res;
}

export async function getTags(): Promise<Tag[]> {
  const res: Tag[] = await fetchWithCache(
    `${config.strapi.toString()}/api/tags`,
  );

  return res;
}
