import * as z from "zod";

export type Reveeled = {
    id: string;
    m?: string;
    n?: number;
    cond: string;
    name: string;
}

export type Profile = { username: string, id: string }

export type SuccessElement = Reveeled & {
    complete: boolean;
};

export type AuctionElement = {
     qid: string, title: string,auction_id:string, price:number, ends_at: string, serial_no:number
}

export type Card = { serial: number, image: string, title: string, owner: string, shiny:boolean,tier:string,lang:string }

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

export type CardIdentifier = z.infer<typeof CardIdentifier>;

export const MarketParams = z.object({
    serial_no: z.coerce.number()
});

export type MarketParams = z.infer<typeof MarketParams>;