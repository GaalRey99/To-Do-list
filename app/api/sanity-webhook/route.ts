import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    console.log("Webhook recibido de Sanity:", body._type);
    
    // Verificar que sea el documento correcto
    if (body._type === "planSettings" && body.freeTaskLimit !== undefined) {
      console.log("Actualizando límite a:", body.freeTaskLimit);
      
      // Actualizar límite en Convex
      await convex.mutation(api.users.updateTaskLimit, {
        limit: body.freeTaskLimit,
      });
      
      console.log("Límite actualizado exitosamente en Convex");
      
      return NextResponse.json({ 
        success: true, 
        limit: body.freeTaskLimit 
      });
    }

    return NextResponse.json({ 
      received: true, 
      message: "No action needed" 
    });
    
  } catch (error: any) {
    console.error("Error en webhook de Sanity:", error);
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 });
  }
}