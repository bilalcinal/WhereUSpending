using FinanceTracker.Domain;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FinanceTracker.Infrastructure;

public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext context, UserManager<AppUser> userManager)
    {
        // Ensure database created
        await context.Database.EnsureCreatedAsync();

        // Seed demo user
        var demoEmail = "demo@local";
        var user = await userManager.Users.FirstOrDefaultAsync(u => u.Email == demoEmail);
        if (user == null)
        {
            user = new AppUser { UserName = demoEmail, Email = demoEmail, EmailConfirmed = true };
            await userManager.CreateAsync(user, "Pass123$");
        }

        if (await context.Categories.AnyAsync())
            return;

        var demoUserId = user.Id;
        var categories = new[]
        {
            new Category { Name = "Yemek", UserId = demoUserId },
            new Category { Name = "Ulaşım", UserId = demoUserId },
            new Category { Name = "Faturalar", UserId = demoUserId },
            new Category { Name = "Maaş", UserId = demoUserId },
            new Category { Name = "Alışveriş", UserId = demoUserId },
            new Category { Name = "Eğlence", UserId = demoUserId },
            new Category { Name = "Sağlık", UserId = demoUserId },
            new Category { Name = "Eğitim", UserId = demoUserId }
        };

        context.Categories.AddRange(categories);
        await context.SaveChangesAsync();

        var now = DateTime.Now;
        var transactions = new[]
        {
            // Gelirler
            new Transaction { UserId = demoUserId, Amount = 15000m, Type = TransactionType.Income, Date = now.AddDays(-30), Note = "Aylık maaş", CategoryId = categories.First(c => c.Name == "Maaş").Id },
            new Transaction { UserId = demoUserId, Amount = 5000m, Type = TransactionType.Income, Date = now.AddDays(-15), Note = "Ek iş geliri", CategoryId = categories.First(c => c.Name == "Maaş").Id },
            
            // Giderler - Yemek
            new Transaction { UserId = demoUserId, Amount = 120.50m, Type = TransactionType.Expense, Date = now.AddDays(-2), Note = "Market alışverişi", CategoryId = categories.First(c => c.Name == "Yemek").Id },
            new Transaction { UserId = demoUserId, Amount = 85.00m, Type = TransactionType.Expense, Date = now.AddDays(-5), Note = "Restoran", CategoryId = categories.First(c => c.Name == "Yemek").Id },
            new Transaction { UserId = demoUserId, Amount = 45.30m, Type = TransactionType.Expense, Date = now.AddDays(-8), Note = "Kahve ve atıştırmalık", CategoryId = categories.First(c => c.Name == "Yemek").Id },
            new Transaction { UserId = demoUserId, Amount = 200.00m, Type = TransactionType.Expense, Date = now.AddDays(-12), Note = "Haftalık market", CategoryId = categories.First(c => c.Name == "Yemek").Id },
            
            // Giderler - Ulaşım
            new Transaction { UserId = demoUserId, Amount = 150.00m, Type = TransactionType.Expense, Date = now.AddDays(-1), Note = "Benzin", CategoryId = categories.First(c => c.Name == "Ulaşım").Id },
            new Transaction { UserId = demoUserId, Amount = 50.00m, Type = TransactionType.Expense, Date = now.AddDays(-7), Note = "Taksi", CategoryId = categories.First(c => c.Name == "Ulaşım").Id },
            new Transaction { UserId = demoUserId, Amount = 100.00m, Type = TransactionType.Expense, Date = now.AddDays(-14), Note = "Otobüs kartı", CategoryId = categories.First(c => c.Name == "Ulaşım").Id },
            
            // Giderler - Faturalar
            new Transaction { UserId = demoUserId, Amount = 800.00m, Type = TransactionType.Expense, Date = now.AddDays(-3), Note = "Elektrik faturası", CategoryId = categories.First(c => c.Name == "Faturalar").Id },
            new Transaction { UserId = demoUserId, Amount = 300.00m, Type = TransactionType.Expense, Date = now.AddDays(-10), Note = "Su faturası", CategoryId = categories.First(c => c.Name == "Faturalar").Id },
            new Transaction { UserId = demoUserId, Amount = 200.00m, Type = TransactionType.Expense, Date = now.AddDays(-18), Note = "İnternet faturası", CategoryId = categories.First(c => c.Name == "Faturalar").Id },
            
            // Giderler - Alışveriş
            new Transaction { UserId = demoUserId, Amount = 350.00m, Type = TransactionType.Expense, Date = now.AddDays(-4), Note = "Kıyafet alışverişi", CategoryId = categories.First(c => c.Name == "Alışveriş").Id },
            new Transaction { UserId = demoUserId, Amount = 120.00m, Type = TransactionType.Expense, Date = now.AddDays(-9), Note = "Kitap alışverişi", CategoryId = categories.First(c => c.Name == "Alışveriş").Id },
            
            // Giderler - Eğlence
            new Transaction { UserId = demoUserId, Amount = 150.00m, Type = TransactionType.Expense, Date = now.AddDays(-6), Note = "Sinema", CategoryId = categories.First(c => c.Name == "Eğlence").Id },
            new Transaction { UserId = demoUserId, Amount = 80.00m, Type = TransactionType.Expense, Date = now.AddDays(-11), Note = "Konser bileti", CategoryId = categories.First(c => c.Name == "Eğlence").Id },
            
            // Giderler - Sağlık
            new Transaction { UserId = demoUserId, Amount = 250.00m, Type = TransactionType.Expense, Date = now.AddDays(-13), Note = "Doktor muayenesi", CategoryId = categories.First(c => c.Name == "Sağlık").Id },
            
            // Giderler - Eğitim
            new Transaction { UserId = demoUserId, Amount = 500.00m, Type = TransactionType.Expense, Date = now.AddDays(-16), Note = "Online kurs", CategoryId = categories.First(c => c.Name == "Eğitim").Id },
        };

        context.Transactions.AddRange(transactions);
        await context.SaveChangesAsync();
    }
} 