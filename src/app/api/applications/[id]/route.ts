import dbConnect from '@/lib/dbConnect';
import ApplicationModel from '@/models/Application';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import User from '@/models/User';
import mongoose from 'mongoose';

// GET /api/applications/:id
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: 'Invalid application ID' }, { status: 400 });
    }

    // Resolve real user _id from email — same pattern as GET /api/applications
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return Response.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const application = await ApplicationModel.findOne({ _id: id, userId: user._id });
    if (!application) {
      return Response.json({ success: false, message: 'Application not found' }, { status: 404 });
    }

    return Response.json({ success: true, application }, { status: 200 });
  } catch (error) {
    console.error('[GET /api/applications/:id]', error);
    return Response.json({ success: false, message: 'Error fetching application' }, { status: 500 });
  }
}

// PUT /api/applications/:id — full update from edit form
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: 'Invalid application ID' }, { status: 400 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return Response.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const body = await request.json();

    // Strip fields that must never be overwritten
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, __v, userId, createdAt, updatedAt, ...updateData } = body;

    const application = await ApplicationModel.findOneAndUpdate(
      { _id: id, userId: user._id },   // user._id is a real ObjectId — no mismatch
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!application) {
      return Response.json({ success: false, message: 'Application not found' }, { status: 404 });
    }

    return Response.json({ success: true, application }, { status: 200 });
  } catch (error) {
    console.error('[PUT /api/applications/:id]', error);
    return Response.json({ success: false, message: 'Error updating application' }, { status: 500 });
  }
}

// PATCH /api/applications/:id — status-only update (drag-and-drop)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: 'Invalid application ID' }, { status: 400 });
    }

    // Resolve real user _id from email — same pattern as GET /api/applications
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return Response.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const { status } = body as { status?: string };

    const validStatuses = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      return Response.json(
        { success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    // user._id is a real ObjectId fetched from DB — no type mismatch possible
    const application = await ApplicationModel.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!application) {
      return Response.json({ success: false, message: 'Application not found' }, { status: 404 });
    }

    return Response.json({ success: true, application }, { status: 200 });
  } catch (error) {
    console.error('[PATCH /api/applications/:id]', error);
    return Response.json({ success: false, message: 'Error updating status' }, { status: 500 });
  }
}

// DELETE /api/applications/:id
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: 'Invalid application ID' }, { status: 400 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return Response.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const application = await ApplicationModel.findOneAndDelete({ _id: id, userId: user._id });
    if (!application) {
      return Response.json({ success: false, message: 'Application not found' }, { status: 404 });
    }

    return Response.json({ success: true, message: 'Application deleted' }, { status: 200 });
  } catch (error) {
    console.error('[DELETE /api/applications/:id]', error);
    return Response.json({ success: false, message: 'Error deleting application' }, { status: 500 });
  }
}