import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import ApplicationModel from '@/models/Application';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import User from '@/models/User';
export const dynamic = 'force-dynamic';

// GET /api/applications — get all applications for logged-in user
export async function GET(request: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    // session.user._id is not reliably populated by next-auth — resolve via email
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return Response.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const applications = await ApplicationModel.find({ userId: user._id }).sort({ createdAt: -1 });

    return Response.json({ success: true, applications }, { status: 200 });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return Response.json({ success: false, message: 'Error fetching applications' }, { status: 500 });
  }
}

// POST /api/applications — create new application
export async function POST(request: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const {
      company,
      role,
      status,
      jobDescriptionLink,
      notes,
      salaryRange,
      location,
      seniority,
      requiredSkills,
      niceToHaveSkills,
      resumeSuggestions,
      dateApplied,
    } = body;

    if (!company || !role) {
      return Response.json(
        { success: false, message: 'Company and role are required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    const application = await ApplicationModel.create({
      userId: user._id,
      company,
      role,
      status: status || 'Applied',
      jobDescriptionLink,
      notes,
      salaryRange,
      location,
      seniority,
      requiredSkills: requiredSkills || [],
      niceToHaveSkills: niceToHaveSkills || [],
      resumeSuggestions: resumeSuggestions || [],
      dateApplied: dateApplied || new Date(),
    });

    return Response.json({ success: true, application }, { status: 201 });
  } catch (error) {
    console.error('Error creating application:', error);
    return Response.json({ success: false, message: 'Error creating application' }, { status: 500 });
  }
}