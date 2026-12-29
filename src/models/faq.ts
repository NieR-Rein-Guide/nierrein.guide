import { cachedAxiosGetData } from "@libs/cached-axios";
import { FAQ } from "./types";
import { env } from "../env";

export async function getFAQ(): Promise<FAQ> {
  const data = await cachedAxiosGetData(
    `${env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT}/faq?populate=*`,
  );

  const faq: FAQ = data.data;

  return faq;
}
