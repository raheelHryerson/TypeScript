export interface GreenhouseJob{
    id: number;
    title: string;
    location: {
        name: string;
    };
    absolute_url: string;
    updated_at: string;
    content?: string;
}