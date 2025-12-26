"""
Django management command to clean test data from database.
Keeps admin account and reference data (products, services, skills, equipment).
"""
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction


class Command(BaseCommand):
    help = 'Clean test data from database, keeping admin account and reference data'

    def add_arguments(self, parser):
        parser.add_argument(
            '--confirm',
            action='store_true',
            help='Confirm deletion without prompting',
        )
        parser.add_argument(
            '--keep-staff',
            action='store_true',
            help='Keep staff users and their profiles',
        )

    def handle(self, *args, **options):
        if not options['confirm']:
            self.stdout.write(self.style.WARNING(
                '\n⚠️  This will delete ALL test data from the database!'
            ))
            self.stdout.write('The following will be DELETED:')
            self.stdout.write('  - All orders and order items')
            self.stdout.write('  - All jobs and job assignments')
            self.stdout.write('  - All payments and webhook logs')
            self.stdout.write('  - All leave requests and swap requests')
            self.stdout.write('  - All warranties')
            self.stdout.write('  - All OTP requests')
            if not options['keep_staff']:
                self.stdout.write('  - All customer and staff users (except admin)')
            else:
                self.stdout.write('  - All customer users (keeping staff)')

            self.stdout.write('\nThe following will be KEPT:')
            self.stdout.write('  - Admin account(s)')
            self.stdout.write('  - Products, Services, Skills, Equipment')
            if options['keep_staff']:
                self.stdout.write('  - Staff users and profiles')

            confirm = input('\nType "yes" to confirm: ')
            if confirm.lower() != 'yes':
                self.stdout.write(self.style.ERROR('Aborted.'))
                return

        try:
            with transaction.atomic():
                self._clean_data(keep_staff=options['keep_staff'])

            self.stdout.write(self.style.SUCCESS('\n✅ Test data cleaned successfully!'))
        except Exception as e:
            raise CommandError(f'Error cleaning data: {e}')

    def _clean_data(self, keep_staff=False):
        from apps.scheduling.models import (
            JobEquipment, JobSwapRequest, Job, LeaveRequest
        )
        from apps.payments.models import Payment
        from apps.orders.models import OrderItem, Order
        from apps.products.models import Warranty
        from apps.notifications.models import OTPRequest
        from apps.users.models import User, CustomerProfile, StaffProfile, UserRole

        # 1. Job-related data
        count = JobEquipment.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} job equipment records')

        count = JobSwapRequest.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} job swap requests')

        count = Job.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} jobs')

        # 2. Payment data
        count = Payment.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} payments')

        # 3. Order data
        count = OrderItem.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} order items')

        count = Order.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} orders')

        # 4. Leave requests
        count = LeaveRequest.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} leave requests')

        # 5. Warranties
        count = Warranty.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} warranties')

        # 6. OTP requests
        count = OTPRequest.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} OTP requests')

        # 7. User profiles
        count = CustomerProfile.objects.all().delete()[0]
        self.stdout.write(f'  Deleted {count} customer profiles')

        if not keep_staff:
            count = StaffProfile.objects.all().delete()[0]
            self.stdout.write(f'  Deleted {count} staff profiles')

        # 8. Non-admin users
        if keep_staff:
            users_to_delete = User.objects.filter(role=UserRole.CUSTOMER)
        else:
            users_to_delete = User.objects.exclude(
                role=UserRole.ADMIN
            ).filter(is_superuser=False)

        count = users_to_delete.delete()[0]
        self.stdout.write(f'  Deleted {count} users')

        # Show remaining admins
        admins = User.objects.filter(role=UserRole.ADMIN) | User.objects.filter(is_superuser=True)
        self.stdout.write(f'\n  Remaining admin accounts: {admins.count()}')
        for admin in admins:
            self.stdout.write(f'    - {admin.username} (role={admin.role}, superuser={admin.is_superuser})')
