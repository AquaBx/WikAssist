import * as z from "zod";

export type Reveeled = {
    id: string;
    m?: string;
    n?: number;
    cond: string;
    name: string;
}

export type SuccessElement = Reveeled & {
    complete: boolean;
};

export type AuctionElement = {
     qid: string, title: string,id:string
}

export type Card = { serial: number, image: string, title: string, owner: string }

export type QCard = {
    image: string, title: string, owners: {
        name: string,
        possession: {
            [key: string]: number
        }
    }
}

export const CardIdentifier = z.object({
    id : z.union([
        z.uuidv4(),
        z.string().regex(/^Q\d+$/)
    ])
})



export const MarketParams = z.object({
    q: z.string().optional(),
    words: z.string().array().optional(),
    langs: z.string().array().optional(),
    tiers: z.enum(["fer", "bronze", "argent", "or", "platine", "diamant"]).array().optional(),
    lots: z.boolean().optional(),
    // max_price: z.coerce.number().optional(),
    sort: z.enum(["ending" , "price_asc"]).default("ending"),
    limit: z.coerce.number().default(30),
    offset: z.coerce.number().default(0)
});

export type MarketParams = z.infer<typeof MarketParams>;