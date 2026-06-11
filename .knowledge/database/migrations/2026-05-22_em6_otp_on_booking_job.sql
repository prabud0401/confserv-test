-- EM-6: OTP columns on confserv_booking_job (1:1 with session_link)

IF COL_LENGTH(N'[confserv].[confserv_booking_job]', N'otp_code') IS NULL
    ALTER TABLE [confserv].[confserv_booking_job]
        ADD [otp_code] NVARCHAR(10) NULL;
GO

IF COL_LENGTH(N'[confserv].[confserv_booking_job]', N'otp_expires_at') IS NULL
    ALTER TABLE [confserv].[confserv_booking_job]
        ADD [otp_expires_at] DATETIME2(7) NULL;
GO

IF COL_LENGTH(N'[confserv].[confserv_booking_job]', N'otp_attempts') IS NULL
    ALTER TABLE [confserv].[confserv_booking_job]
        ADD [otp_attempts] INT NOT NULL CONSTRAINT [DF_cbj_otp_attempts] DEFAULT (0);
GO

IF COL_LENGTH(N'[confserv].[confserv_booking_job]', N'otp_verified') IS NULL
    ALTER TABLE [confserv].[confserv_booking_job]
        ADD [otp_verified] BIT NOT NULL CONSTRAINT [DF_cbj_otp_verified] DEFAULT (0);
GO
