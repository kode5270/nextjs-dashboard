'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import postgres from 'postgres';
import { redirect } from 'next/navigation';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

const formSchema = z.object({
    id: z.string(),
    customerId: z.string(),
    amount: z.coerce.number(),
    status: z.enum(['pending', 'paid']),
    date: z.string(),
});

const CreateInvoices = formSchema.omit({ id: true, date: true });

export  async function createInvoices( formData : FormData) {

    const {customerId, amount, status} = CreateInvoices.parse({
        customerId : formData.get('customerId'),
        amount : formData.get('amount'),
        status : formData.get('status'),
    });
    
    const amountInCents = amount * 100;
    const date = new Date().toISOString().split('T')[0]; // it gives DD-MM-YYYY format

    await sql`
        INSERT INTO invoices (customer_id,amount,status,date)
        VALUES (${customerId},${amountInCents},${status},${date})
        `;
    revalidatePath('/dashboard/invoices');  //prefecthing to get new data
    redirect('/dashboard/invoices');        //redirect user to invoices page
};