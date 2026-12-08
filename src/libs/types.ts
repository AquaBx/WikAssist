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
