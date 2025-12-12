import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';

export interface ProgressEvent {
  step: number;
  totalSteps: number;
  message: string;
  completed: boolean;
  data?: {
    fileId?: string;
    googleDocsUrl?: string;
    editUrl?: string;
  };
  error?: string;
}

/**
 * Service to manage SSE progress streams for report generation
 * Each report generation gets a unique stream identified by reportId
 */
@Injectable()
export class ReportProgressService {
  // Map of reportId -> Subject for progress events
  private progressStreams = new Map<number, Subject<ProgressEvent>>();

  /**
   * Create a new progress stream for a report
   */
  createStream(reportId: number): Observable<ProgressEvent> {
    // Clean up any existing stream for this report
    this.closeStream(reportId);

    // Create new subject
    const subject = new Subject<ProgressEvent>();
    this.progressStreams.set(reportId, subject);

    return subject.asObservable();
  }

  /**
   * Emit progress event to the stream
   */
  emitProgress(reportId: number, event: ProgressEvent): void {
    const subject = this.progressStreams.get(reportId);
    if (subject) {
      subject.next(event);
      
      // Auto-close stream when completed or error
      if (event.completed || event.error) {
        this.closeStream(reportId);
      }
    }
  }

  /**
   * Close and cleanup a progress stream
   */
  closeStream(reportId: number): void {
    const subject = this.progressStreams.get(reportId);
    if (subject) {
      subject.complete();
      this.progressStreams.delete(reportId);
    }
  }

  /**
   * Check if a stream exists for a report
   */
  hasStream(reportId: number): boolean {
    return this.progressStreams.has(reportId);
  }
}
