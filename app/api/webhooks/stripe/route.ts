import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: NextRequest) {
  // LOG TEMPORAL PARA DEBUG
  console.log("WEBHOOK_SECRET cargado:", process.env.STRIPE_WEBHOOK_SECRET?.substring(0, 15) + "...");
  
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  console.log("Evento de Stripe recibido:", event.type);

  // Manejar eventos
  switch (event.type) {
    case "checkout.session.completed":
      const session = event.data.object as Stripe.Checkout.Session;
      
      console.log("Actualizando usuario a Premium:", session.metadata?.userId);
      
      // Actualizar usuario a premium en Convex
      await convex.mutation(api.users.updateSubscriptionStatus, {
        clerkUserId: session.metadata!.userId,
        isPremium: true,
        stripeCustomerId: session.customer as string,
        stripeSubscriptionId: session.subscription as string,
        subscriptionStatus: "active",
      });
      
      console.log("Usuario actualizado exitosamente");
      break;

    case "customer.subscription.deleted":
      const subscription = event.data.object as Stripe.Subscription;
      
      console.log("Cancelando suscripción para customer:", subscription.customer);
      
      // Obtener el userId del customer
      const customer = await stripe.customers.retrieve(subscription.customer as string);
      if (customer.deleted) break;
      
      const sessions = await stripe.checkout.sessions.list({
        customer: subscription.customer as string,
        limit: 1,
      });
      
      if (sessions.data.length > 0 && sessions.data[0].metadata?.userId) {
        await convex.mutation(api.users.updateSubscriptionStatus, {
          clerkUserId: sessions.data[0].metadata.userId,
          isPremium: false,
          subscriptionStatus: "canceled",
        });
        
        console.log("Suscripción cancelada exitosamente");
      }
      break;

    default:
      console.log(`Evento no manejado: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}


