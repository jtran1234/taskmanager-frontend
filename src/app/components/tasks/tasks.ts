import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskService, Task } from '../../services/task';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  username = '';
  isLoading = false;
  errorMessage = '';

  newTask: Task = {
    title: '',
    description: '',
    completed: false,
  };

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.username = this.authService.getUsername() || '';
    this.loadTasks();
  }

  loadTasks(): void {
    this.isLoading = true;
    this.taskService.getAllTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load tasks';
        this.isLoading = false;
      },
    });
  }

  createTask(): void {
    if (!this.newTask.title) return;

    this.taskService.createTask(this.newTask).subscribe({
      next: (task) => {
        this.tasks.push(task);
        this.newTask = { title: '', description: '', completed: false };
      },
      error: () => {
        this.errorMessage = 'Failed to create task';
      },
    });
  }

  toggleComplete(task: Task): void {
    const updated = { ...task, completed: !task.completed };
    this.taskService.updateTask(task.id!, updated).subscribe({
      next: (updatedTask) => {
        const index = this.tasks.findIndex((t) => t.id === task.id);
        this.tasks[index] = updatedTask;
      },
    });
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter((t) => t.id !== id);
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
